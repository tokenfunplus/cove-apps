import { simpleFace } from './litter.js';
import { makePattern } from './pattern.js';
import { createPen, examplePath } from './pen.js';
import { createPreview, previewFill } from './preview.js';
import { sample, icon } from './tools.js';
import { palette, pinLimit, capacity, drawTile } from './shelf.js';
import { featureSize, extraArt } from './features.js';
import { coats } from './pile.js';
import { t, onLanguage, personality } from './i18n.js';

const $ = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];
const rounded = (n) => Math.round(n * 10000) / 10000;
const bitArt = {
  ...extraArt,
  eye: '<circle cx="24" cy="24" r="15" fill="#251816"/><circle cx="18" cy="17" r="4" fill="white"/><circle cx="28" cy="21" r="1.6" fill="white"/>',
  button:
    '<circle cx="24" cy="24" r="18" fill="#925936" stroke="#61361f" stroke-width="2"/><circle cx="24" cy="24" r="14" fill="#703b23"/><path d="m18 18 12 12m0-12L18 30" stroke="#ffebc5" stroke-width="4" stroke-linecap="round"/>',
  wink: '<path d="M8 31Q22 8 40 31"/>',
  nose: '<path fill="#ea887b" d="M8 16C10 9 38 9 40 16Q41 24 24 35Q7 25 8 16"/>',
  smile: '<path d="M7 17Q23 43 41 17"/>',
  cat: '<path d="M5 20Q13 36 24 20Q35 36 43 20"/>',
  blush:
    '<ellipse cx="24" cy="24" rx="19" ry="10" fill="#fa9b98"/><path d="m14 28 5-9m3 9 5-9m3 9 5-9" stroke="#ffdec6" stroke-width="2.5"/>',
  heart:
    '<path fill="#df604c" d="M24 40C-15 15 14 0 24 15C34 0 63 15 24 40"/><path fill="none" stroke-dasharray="3 2" stroke="#ffdfbd" stroke-width="1.6" d="M24 35C-5 15 15 6 24 21C33 6 53 15 24 35"/>',
};
const labels = { cat: 'Kitty', bandage: 'Patch', glasses: 'Specs' };
const isExtra = (kind) => Object.hasOwn(extraArt, kind);
const patterns = {
  bunny: palette.get('Peach'),
  cat: palette.get('Mint'),
  bean: palette.get('Lilac'),
  star: palette.get('Butter'),
  heart: palette.get('Peach'),
  cloud: palette.get('Vanilla'),
};

function stamp(kind) {
  const stitch = ['smile', 'cat', 'wink'].includes(kind);
  return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" ${stitch ? 'stroke="#562f23" stroke-width="5" stroke-linecap="round"' : ''}>${bitArt[kind]}</svg>`;
}
function samplePattern(name, color) {
  const line = examplePath(name);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path stroke="#a46946" stroke-width="3.6" fill="${color}" d="M${line.map(([x, y]) => [Math.round(x * 100), Math.round(y * 100)]).join('L')}Z"/></svg>`;
}

function confirmAction(title, detail, action, accept) {
  const dialog = $('#confirm');
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('p').textContent = t(detail);
  $('#yes').textContent = t(action);
  $('#yes').onclick = () => {
    dialog.close();
    accept();
  };
  $('#no').onclick = () => dialog.close();
  dialog.showModal();
  $('#no').focus();
}

export function createWorkshop({
  stage,
  library,
  selectToy,
  storeToy,
  openBoxes,
  removeToy,
  prepare,
  announce,
  draftChanged,
  clearDraft,
  sound,
}) {
  const canvas = $('#toy');
  const preview = createPreview($('#preview'));
  const steps = all('#steps button');
  let draft,
    pattern,
    editing = -1,
    step = '',
    selected = -1,
    kind = 'eye',
    drag,
    held,
    referenceFill,
    matchLabel,
    mood,
    started;
  const history = [],
    future = [];
  function updateSteps() {
    for (const button of steps) {
      const next = button.dataset.step;
      button.disabled =
        next === step ||
        (step === 'draw' && $('#sew').disabled) ||
        (next === 'face' && draft.stuffing < 25);
    }
  }
  const pen = createPen(
    $('#pad'),
    (s) => {
      if (step === 'draw') {
        if (!s.drawing) draftChanged();
        if (s.remap) {
          draft.features = draft.features.map(s.remap);
          for (const stack of [history, future]) {
            for (let i = 0; i < stack.length; i++) stack[i] = stack[i].map(s.remap);
          }
        }
        if (!pattern && !draft.stuffing) draft.color = patterns[s.sample] || palette.get('Butter');
        preview.update(pen.previewStrokes, draft, s.drawing);
      }
      $('#blank').hidden = s.hasDrawing || s.drawing;
      drawHeading(s.pull);
      $('#drawHint').hidden = s.pull;
      $('#reach').hidden = !s.pull;
      $('#drawMode').setAttribute('aria-pressed', !s.pull);
      $('#pullMode').setAttribute('aria-pressed', s.pull);
      $('#pullMode').disabled = !s.hasDrawing;
      $('#pad').classList.toggle('pull', s.pull);
      $('#undo').disabled = !s.canUndo;
      $('#redo').disabled = !s.canRedo;
      $('#clear').disabled = !s.hasDrawing;
      $('#surprise').disabled = $('#sew').disabled = !s.hasDrawing || s.drawing;
      if (step === 'draw') updateSteps();
      if (s.atLimit && !s.drawing && step === 'draw')
        announce(t('The pattern is full. Undo a stroke to draw more.'));
    },
    (remap) => {
      if (step !== 'draw') return;
      const live = remap ? { ...draft, features: draft.features.map(remap) } : draft;
      preview.update(pen.previewStrokes, live, true);
    },
    (message) => announce(t(message))
  );
  $('#drawMode').onclick = () => pen.setPull(false);
  $('#pullMode').onclick = () => pen.setPull(true);
  function setReach(value) {
    pen.setReach(value);
    for (const b of all('[data-reach]')) b.setAttribute('aria-pressed', +b.dataset.reach === value);
  }
  for (const b of all('[data-reach]')) b.onclick = () => setReach(+b.dataset.reach);
  const show = (next) => {
    stopPump();
    drag = null;
    if (next === 'stuff') {
      referenceFill = previewFill(draft);
      matchLabel = draft.stuffing ? 'Restore {fill}%' : 'Use {fill}%';
    }
    if (step === 'draw' && next !== 'draw') preview.clear();
    step = next;
    document.body.dataset.step = next;
    $('#workshop').hidden = !next;
    $('#patternTools').hidden = next !== 'draw';
    $('#fillingTools').hidden = next !== 'stuff';
    $('#faceTools').hidden = next !== 'face';
    $('#selection').hidden = $('#ghost').hidden = true;
    const current = ['draw', 'stuff', 'face'].indexOf(next);
    all('#steps li').forEach((li, i) => {
      li.classList.toggle('passed', i < current);
      if (i === current) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    if (next === 'draw') {
      drawLabels();
      preview.update(pen.previewStrokes, draft, false);
    } else if (next === 'stuff' || next === 'face') {
      stage.orient(next);
      if (next === 'stuff') showFill();
      else choose(kind);
    }
    if (next) {
      updateSteps();
      $('.sewn-edge').scrollTop = 0;
      draftChanged();
    }
  };
  function open(index = -1, restored) {
    const { toys } = library();
    if (index < 0 && toys.length > capacity) {
      announce(t('Your toy box is full. Remove a plush to make room.'));
      return;
    }
    $('#box').close();
    prepare();
    editing = index;
    pattern = null;
    kind = 'eye';
    mood = -1;
    history.length = future.length = 0;
    draft =
      restored?.toy ??
      (index < 0
        ? {
            name: 'Puff',
            color: palette.get('Butter'),
            fluffy: false,
            stuffing: 0,
            strokes: [],
            features: [],
          }
        : structuredClone(toys[index]));
    $('#toyName').value = draft.name;
    if (draft.features.some((p) => p.kind === 'eye' || p.kind === 'wink'))
      mood = draft.features.some((p) => p.kind === 'wink') ? 1 : 0;
    $('#saveCopy').hidden = index < 0;
    $('#saveCopy').disabled = toys.length > capacity;
    pen.setStrokes(draft.strokes);
    setReach(0.24);
    if (index >= 0) pen.setPull(true);
    const target = restored?.step ?? (index < 0 ? 'draw' : 'face');
    if (target === 'draw' || !pen.getStrokes().length) show('draw');
    else sew(target);
  }
  function cancel() {
    const leave = () => {
      show('');
      if (pattern) selectToy(library().active);
      else clearDraft();
      draft = pattern = null;
    };
    if (!pattern && !pen.getStrokes().length) leave();
    else
      confirmAction(
        t('Leave the workshop?'),
        'Your unfinished changes will be lost. Saved toys stay in the toy box.',
        'Discard',
        leave
      );
  }
  function sew(next = 'stuff') {
    const strokes = pen.getStrokes();
    if (!strokes.length) return;
    if (!pattern || JSON.stringify(strokes) !== JSON.stringify(draft.strokes)) {
      try {
        pattern = makePattern(strokes);
      } catch (error) {
        announce(t(error.message));
        show('draw');
        return;
      }
      draft.strokes = strokes;
      // The mesh hides pins off the fabric. Retain them until saving, so
      // undoing a redraw also brings back the original face.
      stage.mount(pattern, draft);
      if (draft.features.some((p) => !pattern.surface(p.x, p.y)))
        announce(t('Some pieces are outside this shape. Undo the drawing to bring them back.'));
    }
    sound('switch');
    show(next);
  }
  $('#create').onclick = $('#another').onclick = () => open();
  $('#edit').onclick = () => open(library().active);
  for (const button of steps)
    button.onclick = () => {
      const next = button.dataset.step;
      if (step === 'draw') sew(next);
      else show(next);
    };
  $('#leave').onclick = cancel;
  $('#undo').onclick = pen.undo;
  $('#redo').onclick = pen.redo;
  $('#clear').onclick = pen.clear;
  $('#sew').onclick = () => sew();
  $('#surprise').onclick = () => {
    openBoxes({ ...draft, strokes: pen.getStrokes() }, () => {
      show('');
      pattern = draft = null;
    });
  };
  for (const [name, color] of Object.entries(patterns)) {
    const b = document.createElement('button');
    b.dataset.sample = name;
    b.innerHTML = samplePattern(name, color) + '<span></span>';
    b.onclick = () => {
      pen.example(name);
      sound('switch');
    };
    $('#samples').append(b);
  }

  function drawHeading(pull) {
    $('#drawHeading').textContent = t(pull ? 'Pull the outline' : 'Draw the outline');
  }
  function drawLabels() {
    drawHeading($('#pad').classList.contains('pull'));
    $('#previewFill').textContent = t('{fill}% fill', { fill: previewFill(draft) });
    $('#sew').title = t(draft.stuffing ? 'Adjust stuffing' : 'Start stuffing');
  }
  function fillLabels() {
    $('#matchFill').textContent = t(matchLabel, { fill: referenceFill });
    $('#pins').title = draft.stuffing < 25 ? t('Add at least 25% stuffing before pinning a face.') : '';
    $('#pump span').textContent = t(
      draft.stuffing === 100
        ? 'Full!'
        : draft.stuffing < 25 && draft.stuffing > 0
          ? 'Fill to 25%'
          : draft.stuffing < 25
            ? 'Hold to stuff'
            : 'Add more fluff'
    );
  }
  function showFill() {
    $('#cotton').value = draft.stuffing;
    $('#amount').value = draft.stuffing + '%';
    $('#matchFill').hidden = draft.stuffing === referenceFill;
    $('#cotton').style.setProperty('--pct', draft.stuffing + '%');
    $('#pins').disabled = draft.stuffing < 25;
    updateSteps();
    fillLabels();
    for (const b of all('#swatches button'))
      b.setAttribute('aria-pressed', b.dataset.color === draft.color);
    const print = draft.print || 'solid';
    $('#lining').hidden = print === 'solid';
    const accent = draft.accent || palette.get('Vanilla');
    for (const b of all('#accents button')) b.setAttribute('aria-pressed', b.dataset.color === accent);
    for (const b of all('#prints button')) b.setAttribute('aria-pressed', b.dataset.print === print);
    $('#prints').style.setProperty('--base', draft.color);
    $('#prints').style.setProperty('--accent', draft.color === accent ? secondary(draft.color) : accent);
    for (const b of all('[data-length]'))
      b.setAttribute('aria-pressed', (b.dataset.length === 'fluffy') === draft.fluffy);
    stage.style(draft);
    draftChanged();
  }
  function pump(time) {
    if (!held) return;
    const fill = Math.min(100, held.fill + Math.floor((time - started) * 0.045));
    if (fill > draft.stuffing) {
      draft.stuffing = fill;
      showFill();
    }
    if (fill < 100) requestAnimationFrame(pump);
    else stopPump();
  }
  function stopPump() {
    if (!held) return;
    held = null;
    $('#pump').classList.remove('pumping');
  }
  const nozzle = $('#pump');
  nozzle.onpointerdown = (e) => {
    if (e.button !== 0 || held) return;
    nozzle.setPointerCapture(e.pointerId);
    held = { fill: draft.stuffing };
    started = performance.now();
    nozzle.classList.add('pumping');
    sound('lift');
    requestAnimationFrame(pump);
  };
  nozzle.onpointerup = () => {
    if (held && performance.now() - started < 240) {
      draft.stuffing = Math.min(100, held.fill + 25);
      showFill();
    }
    stopPump();
  };
  nozzle.onpointercancel = nozzle.onlostpointercapture = stopPump;
  window.addEventListener('blur', stopPump);
  nozzle.onclick = (e) => {
    if (!e.detail) {
      draft.stuffing = Math.min(100, draft.stuffing + 25);
      showFill();
    }
  };
  $('#cotton').oninput = (e) => {
    stopPump();
    draft.stuffing = +e.target.value;
    showFill();
  };
  $('#matchFill').onclick = () => {
    stopPump();
    draft.stuffing = referenceFill;
    showFill();
    sound('switch');
  };
  const secondary = (base) =>
    base === palette.get('Vanilla') ? palette.get('Peach') : palette.get('Vanilla');
  for (const [name, color] of palette) {
    for (const accent of [false, true]) {
      const b = document.createElement('button');
      b.dataset.color = color;
      b.dataset.shade = name;
      const swatch = document.createElement('canvas');
      sample(swatch, color);
      b.append(swatch);
      b.onclick = () => {
        if (accent) {
          if (draft.color === color) draft.color = draft.accent || secondary(draft.color);
          draft.accent = color;
        } else {
          if (draft.accent === color) draft.accent = draft.color;
          draft.color = color;
        }
        showFill();
      };
      $(accent ? '#accents' : '#swatches').append(b);
    }
  }
  for (const print of coats) {
    const b = document.createElement('button');
    b.dataset.print = print;
    b.onclick = () => {
      draft.print = print;
      draft.accent ??= secondary(draft.color);
      showFill();
    };
    $('#prints').append(b);
  }
  $('#lucky').onclick = () => {
    const pick = (items) => items[Math.floor(Math.random() * items.length)];
    const colors = [...palette.values()];
    draft.color = pick(colors.filter((c) => c !== draft.color));
    draft.accent = pick(colors.filter((c) => c !== draft.color));
    draft.print = pick(coats.slice(1).filter((c) => c !== draft.print));
    sound('switch');
    showFill();
  };
  for (const button of all('[data-length]'))
    button.onclick = () => {
      draft.fluffy = button.dataset.length === 'fluffy';
      showFill();
    };
  $('#redraw').onclick = () => show('draw');
  $('#refill').onclick = () => show('stuff');
  $('#pins').onclick = () => show('face');
  function finish(copy) {
    const visible = draft.features.filter((p) => pattern.surface(p.x, p.y));
    const save = () => {
      draft.name = $('#toyName').value.trim() || 'Puff';
      if (copy && draft.name === library().toys[editing].name)
        draft.name = t('{name} copy', { name: draft.name.slice(0, 13).trimEnd() });
      draft.features = visible;
      show('');
      storeToy(draft, copy ? -1 : editing);
      pattern = draft = null;
    };
    if (visible.length === draft.features.length) save();
    else
      confirmAction(
        t('Save the visible pieces?'),
        'Pieces outside the new outline will be left out. Go back to adjust the drawing.',
        copy ? 'Save a copy' : 'Save',
        save
      );
  }
  $('#finish').onclick = () => finish(false);
  $('#saveCopy').onclick = () => finish(true);

  function locate() {
    if (step !== 'face' || selected < 0) return;
    const p = stage.markers()[selected];
    if (!p) return;
    const item = draft.features[selected];
    const ring = $('#selection');
    ring.hidden = false;
    const diameter = Math.max(30, Math.max(...featureSize[item.kind]) * item.scale * 2 * p.unit + 14);
    Object.assign(ring.style, {
      width: diameter + 'px',
      height: diameter + 'px',
      left: p.x + 'px',
      top: p.y + 'px',
    });
  }
  function faceLabels() {
    $('#saveCopy').title = t($('#saveCopy').disabled ? 'Your toy box is full.' : 'Keep the original plush');
    $('#finish span').textContent = t(editing < 0 ? 'Finish' : 'Save');
    const hasEyes = draft.features.some(
      (p) => p.kind === 'eye' || p.kind === 'wink' || p.kind === 'button'
    );
    $('#auto span').textContent = t(hasEyes ? 'New face' : 'Quick face');
  }
  function choose(type, index = -1) {
    kind = type;
    selected = index;
    $('#selection').hidden = true;
    for (const b of all('#bits button')) {
      b.hidden = isExtra(b.dataset.kind) !== isExtra(kind);
      b.setAttribute('aria-pressed', b.dataset.kind === kind);
    }
    for (const b of all('[data-tab]'))
      b.setAttribute('aria-pressed', (b.dataset.tab === 'extras') === isExtra(kind));
    faceLabels();
    $('#turnPin').disabled = index < 0;
    $('#smaller').disabled = index < 0 || draft.features[index].scale <= 0.3;
    $('#bigger').disabled = index < 0 || draft.features[index].scale >= 1.9;
    $('#unpin').disabled = index < 0;
    $('#undo-pin').disabled = !history.length;
    $('#redo-pin').disabled = !future.length;
    requestAnimationFrame(locate);
  }
  function remember() {
    history.push(structuredClone(draft.features));
    if (history.length > 32) history.shift();
    future.length = 0;
    $('#redo-pin').disabled = true;
  }
  function update(index) {
    stage.dress(draft.features);
    draftChanged();
    choose(draft.features[index]?.kind || kind, index);
  }
  function add(point) {
    if (!point) {
      announce(t('Pin the piece inside the outline.'));
      return;
    }
    if (draft.features.length >= pinLimit) {
      announce(t('Remove a piece to add another.'));
      return;
    }
    remember();
    const item = { kind, x: point.x, y: point.y, scale: 1 };
    if (kind === 'glasses') {
      const eyes = draft.features
        .filter((p) => ['eye', 'button', 'wink'].includes(p.kind))
        .sort((a, b) => a.x - b.x);
      if (eyes.length === 2) {
        const [left, right] = eyes;
        const x = (left.x + right.x) / 2,
          y = (left.y + right.y) / 2;
        const dx = right.x - left.x,
          dy = right.y - left.y;
        if (Math.hypot(x - point.x, y - point.y) < 0.42 && pattern.surface(x, y)) {
          Object.assign(item, {
            x,
            y,
            angle: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
            scale: rounded(Math.min(1.9, Math.max(0.3, Math.hypot(dx, dy) / 0.71))),
          });
        }
      }
    }
    draft.features.push(item);
    update(draft.features.length - 1);
    sound('poke');
  }
  function resizePiece(delta) {
    remember();
    const pin = draft.features[selected];
    pin.scale = rounded(Math.min(1.9, Math.max(0.3, pin.scale + delta)));
    update(selected);
  }
  $('#smaller').onclick = () => resizePiece(-0.15);
  $('#bigger').onclick = () => resizePiece(0.15);
  $('#turnPin').onclick = (e) => {
    remember();
    const pin = draft.features[selected];
    pin.angle = ((pin.angle || 0) + (e.shiftKey ? 15 : -15)) % 360;
    update(selected);
  };
  for (const b of all('[data-tab]')) b.onclick = () => choose(b.dataset.tab === 'extras' ? 'bow' : 'eye');
  $('#unpin').onclick = () => {
    remember();
    draft.features.splice(selected, 1);
    update(-1);
  };
  function restore(from, to) {
    to.push(draft.features);
    draft.features = from.pop();
    update(-1);
  }
  $('#undo-pin').onclick = () => restore(history, future);
  $('#redo-pin').onclick = () => restore(future, history);
  $('#auto').onclick = () => {
    const kept = draft.features.filter((p) => p.kind === 'heart' || isExtra(p.kind));
    const next = (mood + 1) % 5;
    const face = simpleFace(pattern, next);
    if (kept.length + face.length > pinLimit)
      return announce(t('Remove a few extras to make room for a face.'));
    remember();
    mood = next;
    draft.features = [...face, ...kept];
    update(-1);
    sound('switch');
  };
  $('#toyName').oninput = (e) => {
    draft.name = e.target.value;
    draftChanged();
  };
  Object.keys(featureSize).forEach((type) => {
    const b = document.createElement('button');
    b.dataset.kind = type;
    b.innerHTML = stamp(type) + '<span></span>';
    b.onpointerdown = (e) => {
      if (e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      choose(type);
      drag = { id: e.pointerId, source: b, x: e.clientX, y: e.clientY };
    };
    b.onclick = (e) => {
      if (!e.detail) choose(type);
    };
    $('#bits').append(b);
  });

  // Refresh only text when changing languages. Leave active pins, the draft,
  // undo stacks and the rotation of the live preview untouched.
  function localizeControls() {
    const title = (key) => key[0].toUpperCase() + key.slice(1);
    for (const b of all('#samples button')) {
      const name = t(b.dataset.sample);
      b.querySelector('span').textContent = name;
      b.setAttribute('aria-label', name);
    }
    for (const b of all('#swatches button, #accents button')) {
      const color = t(b.dataset.shade);
      b.title = t(b.parentElement.id === 'accents' ? '{color} accent' : '{color} wool', { color });
      b.setAttribute('aria-label', b.title);
    }
    for (const b of all('#prints button')) {
      b.title = t(title(b.dataset.print));
      b.setAttribute('aria-label', b.title);
    }
    for (const b of all('#bits button')) {
      const type = b.dataset.kind;
      b.title = t(title(type));
      b.querySelector('span').textContent = labels[type] ? t(labels[type]) : b.title;
    }
    if (step === 'draw') drawLabels();
    if (step === 'stuff') fillLabels();
    if (step === 'face') faceLabels();
  }
  localizeControls();
  onLanguage(localizeControls);

  function onFaceDown(e) {
    if (step !== 'face' || e.button !== 0) return;
    e.stopImmediatePropagation();
    if (drag) return;
    const x = e.clientX,
      y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    let nearest = Infinity;
    let index = -1;
    stage.markers().forEach((p, i) => {
      if (!p) return;
      const distance = Math.hypot(x - p.x, y - p.y);
      const item = draft.features[i];
      if (
        distance < nearest &&
        distance <= Math.max(12, Math.max(...featureSize[item.kind]) * p.unit * item.scale + 5)
      ) {
        index = i;
        nearest = distance;
      }
    });
    if (index >= 0) choose(draft.features[index].kind, index);
    drag = { id: e.pointerId, x, y, index };
  }
  function onFaceMove(e) {
    if (step !== 'face' || drag?.id !== e.pointerId) return;
    e.stopImmediatePropagation();
    const x = e.clientX,
      y = e.clientY;
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 4) return;
    if (!drag.moved && drag.index >= 0) {
      remember();
      $('#undo-pin').disabled = false;
    }
    drag.moved = true;
    if (drag.source) {
      const ghost = $('#ghost');
      if (ghost.hidden) ghost.innerHTML = stamp(kind);
      ghost.hidden = false;
      Object.assign(ghost.style, { left: x + 'px', top: y + 'px' });
    } else if (drag.index >= 0) {
      const pt = stage.pin(x, y);
      if (pt) {
        Object.assign(draft.features[drag.index], pt);
        stage.dress(draft.features);
        requestAnimationFrame(locate);
      }
    }
  }
  function onFaceEnd(e) {
    if (step !== 'face' || drag?.id !== e.pointerId) return;
    e.stopImmediatePropagation();
    $('#ghost').hidden = true;
    if (e.type === 'pointerup' && ((drag.source && drag.moved) || drag.index === -1))
      add(stage.pin(e.clientX, e.clientY));
    if (drag.index >= 0) {
      choose(kind, drag.index);
      if (drag.moved) draftChanged();
    }
    drag = null;
  }
  canvas.addEventListener('pointerdown', onFaceDown, true);
  window.addEventListener('pointermove', onFaceMove, true);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    window.addEventListener(event, onFaceEnd, true);
  window.addEventListener('resize', () => requestAnimationFrame(locate));
  window.addEventListener('keydown', (e) => {
    if (!step || $('dialog[open]') || e.target.tagName === 'SELECT') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (step === 'draw') e.shiftKey ? pen.redo() : pen.undo();
      if (step === 'face') $(e.shiftKey ? '#redo-pin' : '#undo-pin').click();
    }
    if (step === 'face' && (e.key === 'Backspace' || e.key === 'Delete')) $('#unpin').click();
  });

  // Render just one portrait per frame. Retain a flat thumbnail until the
  // offscreen render finishes, and never save bitmap data in the toy box.
  const portraits = new WeakMap();
  function renderPortrait(toy, tile) {
    const { color, fluffy, stuffing, print, accent } = toy;
    const key = [color, fluffy, stuffing, print, accent].join('/');
    const cached = portraits.get(toy);
    if (cached?.key === key) return tile.replaceWith(cached.canvas);
    let session;
    try {
      session = stage.portraits(toy, 168);
      const canvas = session.draw(toy);
      portraits.set(toy, { key, canvas });
      tile.replaceWith(canvas);
    } catch {
      // The small pattern thumbnail remains usable if WebGL is unavailable.
    } finally {
      session?.dispose();
    }
  }
  let thumbnailFrame;
  $('#box').addEventListener('close', () => cancelAnimationFrame(thumbnailFrame));
  function renderShelf() {
    const { toys, active } = library();
    const queue = [];
    cancelAnimationFrame(thumbnailFrame);
    $('#shelfSpace').textContent = t('{n} of {limit} slots used', { n: toys.length - 1, limit: capacity });
    $('#toys').replaceChildren();
    toys.forEach((toy, i) => {
      const row = document.createElement('div');
      const pick = document.createElement('button');
      pick.setAttribute('aria-pressed', i === active);
      const tile = document.createElement(i ? 'canvas' : 'img');
      if (i) drawTile(tile, toy);
      else {
        tile.src = $('h1 img').src;
        tile.alt = '';
      }
      pick.append(tile);
      queue.push(() => renderPortrait(toy, tile));
      const label = document.createElement('span');
      label.textContent = toy.name;
      const detail = document.createElement('small');
      detail.textContent = personality(toy.birth?.persona ?? 0);
      if (toy.catches)
        detail.textContent +=
          ' · ' + t(toy.catches === 1 ? 'Caught once' : 'Caught {n} times', { n: toy.catches });
      pick.append(label, detail);
      pick.onclick = () => {
        $('#box').close();
        if (i !== active) selectToy(i);
      };
      row.append(pick);
      if (i) {
        const edit = document.createElement('button');
        edit.innerHTML = icon('pencil');
        edit.title = t('Edit {name}', { name: toy.name });
        edit.setAttribute('aria-label', edit.title);
        edit.onclick = () => open(i);
        const remove = document.createElement('button');
        remove.innerHTML = icon('trash');
        remove.title = t('Remove {name}', { name: toy.name });
        remove.setAttribute('aria-label', remove.title);
        remove.onclick = () =>
          confirmAction(
            t('Remove {name}?', { name: toy.name }),
            'This will remove the saved plush and its pattern from your toy box.',
            'Remove',
            () => {
              removeToy(i);
              renderShelf();
            }
          );
        row.append(edit, remove);
      }
      $('#toys').append(row);
    });
    $('#another').disabled = toys.length > capacity;
    function nextImage() {
      if (!$('#box').open) return;
      queue.shift()();
      if (queue.length) thumbnailFrame = requestAnimationFrame(nextImage);
    }
    thumbnailFrame = requestAnimationFrame(nextImage);
  }
  $('#collection').onclick = () => {
    renderShelf();
    $('#box').showModal();
  };
  return {
    restore(saved) {
      open(saved.index, saved);
    },
    snapshot() {
      if (!step || !draft) return null;
      const strokes = pen.getStrokes();
      if (!strokes.length && editing < 0 && !draft.stuffing) return null;
      return { index: editing, step, toy: { ...draft, strokes, name: $('#toyName').value } };
    },
    get step() {
      return step;
    },
  };
}
