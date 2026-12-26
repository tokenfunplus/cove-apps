(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const loupe = el('loupe');
  const paper = el('paper');
  const slider = el('split');
  const zoomButton = el('zoom');
  const touches = new Map();
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  let photos = [], index = 0, save = null;
  let generation = 0, zoom = 1, x = 0, y = 0, drag = '';

  // One quiet interruption per visit, only after a loaded pair sits untouched.
  let idleTimer, dismissAside, spoke = false;
  function quiet() {
    clearTimeout(idleTimer);
    dismissAside?.();
    dismissAside = null;
  }
  function waiting() {
    return photos.length && el('modal').open && !el('proof').hidden &&
      !document.hidden && !loupe.hasAttribute('data-message') && !touches.size && !spoke;
  }
  function activity() {
    quiet();
    if (!waiting()) return;
    idleTimer = setTimeout(() => {
      if (!waiting() || el('oneSave').disabled || PostStage.prefs.language === 'off') return;
      spoke = true;
      dismissAside = PostStage.proofAside(zoom > 1);
      idleTimer = setTimeout(quiet, 5200);
    }, 8000);
  }
  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'keydown', 'input', 'wheel', 'click']) {
    el('proof').addEventListener(type, activity, {passive: true});
  }
  document.addEventListener('visibilitychange', activity);
  el('modal').addEventListener('close', () => { if (!el('modal').open) quiet(); });

  // Only the leading part shrinks. Keep the distinguishing suffix and extension
  // visible on touch screens, with the full filename still available to readers.
  function filename(node, name) {
    const ext = name.match(/\.[a-z0-9]{1,6}$/i)?.[0] || '';
    const stem = Array.from(name.slice(0, name.length - ext.length));
    const lead = document.createElement('span');
    const tail = document.createElement('span');
    lead.textContent = stem.slice(0, -6).join('');
    tail.textContent = stem.slice(-6).join('') + ext;
    node.classList.add('photoName');
    node.title = name;
    node.replaceChildren(lead, tail);
  }

  function describe(node, blob, width, height, type) {
    const n = blob.size;
    const size = n >= 1e6 ? (n / 1e6).toFixed(2) + ' MB'
      : n >= 1000 ? (n / 1000).toFixed(1) + ' KB' : n + ' B';
    const format = type.split('/')[1].toUpperCase();
    const badge = document.createElement('b');
    badge.textContent = format;
    const dimensions = document.createElement('span');
    dimensions.textContent = width + ' × ' + height;
    node.replaceChildren(badge, ' ' + size + ' ', dimensions);
    node.title = format + ' · ' + n.toLocaleString() + ' bytes';
  }

  // Both rasters occupy one rectangle, even if rounding the output to whole
  // pixels changed its aspect slightly. Clip both sides to preserve alpha.
  function render() {
    const item = photos[index];
    const w = loupe.clientWidth, h = loupe.clientHeight;
    if (!item || !w || !h) return;
    const scale = zoom * Math.min(w / item.originalWidth, h / item.originalHeight);
    const width = item.originalWidth * scale;
    const height = item.originalHeight * scale;
    const dx = Math.max(0, (width - w) / 2);
    const dy = Math.max(0, (height - h) / 2);
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    const left = (w - width) / 2 + x;
    Object.assign(paper.style, {
      left: left + 'px', top: (h - height) / 2 + y + 'px',
      width: width + 'px', height: height + 'px'
    });
    const cut = slider.valueAsNumber;
    paper.style.setProperty('--cut', clamp(w * cut / 100 - left, 0, width) + 'px');
    loupe.style.setProperty('--divider', cut + '%');
    slider.setAttribute('aria-valuetext', cut + '% original, ' + (100 - cut) + '% compressed');
    loupe.classList.toggle('zoomed', zoom > 1);
    zoomButton.textContent = zoom > 1 ? 'Fit' : 'Zoom in';
  }

  // Relative to the viewer center so zooming keeps the pointed detail still.
  function magnify(amount, point = {x: 0, y: 0}, from = point) {
    const next = clamp(amount, 1, 96);
    x = point.x - (from.x - x) * next / zoom;
    y = point.y - (from.y - y) * next / zoom;
    zoom = next;
    render();
  }

  function toggleZoom(point) {
    const item = photos[index];
    if (!item || !loupe.clientWidth || !loupe.clientHeight) return;
    const actual = Math.max(item.originalWidth / loupe.clientWidth, item.originalHeight / loupe.clientHeight);
    magnify(zoom > 1 ? 1 : Math.max(2, actual), point);
  }

  function position(event) {
    const box = loupe.getBoundingClientRect();
    return {x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2};
  }

  function reveal(point) {
    slider.value = 50 + 100 * point.x / loupe.clientWidth;
    render();
  }

  function pinch() {
    const [a, b] = touches.values();
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))};
  }

  loupe.addEventListener('pointerdown', event => {
    if (event.button !== 0 || touches.size >= 2 || !photos.length) return;
    event.preventDefault();
    loupe.setPointerCapture(event.pointerId);
    const point = position(event);
    touches.set(event.pointerId, point);
    if (touches.size === 2) {
      drag = 'pinch';
      return;
    }
    const marker = loupe.clientWidth * (slider.valueAsNumber / 100 - 0.5);
    drag = zoom === 1 || Math.abs(point.x - marker) < 24 ? 'split' : 'pan';
    // Wait for a tap or a deliberate drag before moving the divider.
    // The first contact may be one finger of a pinch.
    if (drag === 'pan') loupe.classList.add('panning');
    else if (event.pointerType === 'touch') drag = 'tap';
    else reveal(point);
  });

  loupe.addEventListener('pointermove', event => {
    const old = touches.get(event.pointerId);
    if (!old) return;
    const point = position(event);
    if (drag === 'tap') {
      if (Math.hypot(point.x - old.x, point.y - old.y) < 5) return;
      drag = 'split';
    }
    const start = touches.size === 2 && pinch();
    touches.set(event.pointerId, point);
    if (start) {
      const end = pinch();
      magnify(zoom * end.span / start.span, end, start);
    } else if (drag === 'split') reveal(point);
    else {
      x += point.x - old.x;
      y += point.y - old.y;
      render();
    }
  });

  function release(event) {
    if (!touches.delete(event.pointerId)) return;
    if (drag === 'tap' && event.type === 'pointerup') reveal(position(event));
    drag = touches.size ? 'pan' : '';
    loupe.classList.toggle('panning', !!drag);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    loupe.addEventListener(type, release);
  }
  loupe.addEventListener('wheel', event => {
    if (!photos.length || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    magnify(zoom * Math.exp(-delta * 0.002), position(event));
  }, {passive: false});
  loupe.tabIndex = 0;
  loupe.setAttribute('role', 'group');
  loupe.setAttribute('aria-label', 'Photo comparison. Drag the divider. Zoom in and drag the photo or use arrow keys to pan.');
  loupe.addEventListener('keydown', event => {
    if (event.target !== loupe) return;
    if (event.key === 'Enter' || event.key === ' ') toggleZoom();
    else if (zoom > 1 && event.key.startsWith('Arrow')) {
      x += ({ArrowLeft: 36, ArrowRight: -36})[event.key] || 0;
      y += ({ArrowUp: 36, ArrowDown: -36})[event.key] || 0;
      render();
    } else return;
    event.preventDefault();
  });
  slider.addEventListener('input', render);
  zoomButton.addEventListener('click', () => toggleZoom());
  new ResizeObserver(render).observe(loupe);

  function reset() {
    quiet();
    generation++;
    touches.clear();
    loupe.classList.remove('panning');
    loupe.removeAttribute('data-message');
    el('before').removeAttribute('src');
    el('after').removeAttribute('src');
    slider.value = 50;
    zoom = 1;
    x = y = 0;
  }

  async function select(next) {
    if (!photos.length) return;
    reset();
    const current = generation;
    index = (next + photos.length) % photos.length;
    const item = photos[index];
    const counter = document.createElement('small');
    counter.textContent = (index + 1) + ' of ' + photos.length + ' ';
    const label = document.createElement('span');
    filename(label, item.name);
    el('modalTitle').replaceChildren(counter, label);
    describe(el('beforeData'), item.file, item.originalWidth, item.originalHeight, item.inputMimeType);
    describe(el('afterData'), item.blob, item.width, item.height, item.blob.type);
    el('afterData').classList.toggle('converted', item.inputMimeType !== item.blob.type);
    const status = !item.metTarget ? 'Above limit' : item.unchanged ? 'Original kept' :
      item.blob.size > item.file.size ? 'Larger' : '';
    if (status) {
      const note = document.createElement('span');
      note.textContent = status;
      el('afterData').append(' ', note);
    }
    el('oneSave').textContent = !item.metTarget ? 'Review' : item.sent ? 'Save again' : 'Save photo';
    el('prev').hidden = el('next').hidden = photos.length < 2;
    loupe.dataset.message = 'Loading preview…';
    render();
    try {
      const read = window.PigeonCompressor.toDataURL;
      const before = read(item.file);
      const [a, b] = await Promise.all([before, item.file === item.blob ? before : read(item.blob)]);
      if (current !== generation) return;
      el('before').src = a;
      el('after').src = b;
      await Promise.all([el('before').decode(), el('after').decode()]);
      if (current !== generation) return;
      loupe.removeAttribute('data-message');
      activity();
    } catch {
      if (current === generation) loupe.dataset.message = 'Preview unavailable';
    }
  }

  el('prev').addEventListener('click', () => select(index - 1));
  el('next').addEventListener('click', () => select(index + 1));
  el('oneSave').addEventListener('click', () => save?.(photos[index], index));
  window.Proof = Object.freeze({
    filename,
    current: () => photos[index],
    show(items, initialIndex, onSave) {
      spoke = false;
      photos = items;
      save = onSave;
      return select(initialIndex || 0);
    },
    clear() {
      reset();
      photos = [];
      save = null;
    }
  });
})();
