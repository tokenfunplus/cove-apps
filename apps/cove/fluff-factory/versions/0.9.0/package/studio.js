import { createWorkshop } from './workshop.js';
import { makePattern } from './pattern.js';
import { palette, readShelf, packShelf, packDraft, readDraft, capacity } from './shelf.js';
import { examplePath } from './pen.js';
import { createBoxes } from './boxes.js';
import { register } from './registry.js';
import { createCertificate } from './certificate.js';
import { createStage } from './stage.js';
import { inspectionSlip } from './slip.js';
import { decorate, icon, sample } from './tools.js';
import { loadSettings, saveSettings, isReadOnly, canExportPng, exportPng } from './host.js';
import { bindLanguage, language, onLanguage, t } from './i18n.js';
import { createFriend } from './friend.js';
import { createBath } from './bath.js';
import { bathSound } from './bath-sound.js';
import { createArcade } from './arcade.js';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const canvas = $('#toy');
let toys, active, workshop, friend, bath, arcade;
let settings = { color: palette.get('Vanilla'), stuffing: 70, fluffy: false, name: 'Mochi', sound: false };
let tool = 'poke',
  gesture,
  stage,
  timer,
  audio;
let loaded = false,
  storageMessage,
  draftTimer,
  pendingSave,
  best = 0,
  result;
decorate();

function announce(message) {
  const el = $('#status');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 2900);
}

function warnStorage(message) {
  storageMessage = message;
  const banner = $('#storageNotice');
  banner.hidden = !message;
  banner.textContent = message ? t(message) : '';
  if (message) $('#draftState').hidden = true;
}

function draftState(state) {
  const output = $('#draftState');
  if (!state || storageMessage || !workshop?.step) {
    output.hidden = true;
    return;
  }
  const text = state === 'pending' ? t('Saving…') : '✓ ' + t('Draft saved');
  if (text !== output.textContent) output.textContent = text;
  output.dataset.state = state;
  output.hidden = false;
}

function save(flush = false) {
  clearTimeout(draftTimer);
  draftTimer = undefined;
  if (!loaded) return;
  const data = packShelf(toys, active, settings.sound, language);
  const work = workshop?.snapshot();
  if (!work) draftState();
  if (work) data.draft = packDraft(work);
  if (best) data.clawBest = best;
  const job = saveSettings(data, flush === true);
  pendingSave = job;
  job
    .then(() => {
      if (loaded && storageMessage) warnStorage();
      if (work && pendingSave === job && !draftTimer) draftState('saved');
    })
    .catch((error) => {
      if (error.code === 'conflict') {
        loaded = false;
        warnStorage('Saved elsewhere. Reopen to load the latest toys. This window cannot save.');
      } else if (loaded) {
        warnStorage(
          error.code === 'readonly'
            ? 'Read-only. Changes will not be saved.'
            : 'Could not save. Keep this window open and try again.'
        );
      }
    })
    .finally(() => {
      if (pendingSave === job) pendingSave = null;
    });
}

function draftChanged() {
  if (!loaded) return;
  clearTimeout(draftTimer);
  draftState('pending');
  draftTimer = setTimeout(save, 140);
}

function flushDraft() {
  if (draftTimer !== undefined || (pendingSave && window === window.parent && !window.cove)) save(true);
}

function sound(kind) {
  if (!settings.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  if (['water', 'rinse', 'soap', 'dry', 'brush', 'finish', 'secret', 'duck'].includes(kind))
    return bathSound(audio, kind === 'secret' ? 'finish' : kind);
  const note = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime;
  const [hz, end, volume, duration] = {
    poke: [205, 92, 0.092, 0.15],
    drop: [102, 38, 0.16, 0.22],
    switch: [476, 641, 0.046, 0.078],
    lift: [240, 390, 0.046, 0.12],
  }[kind];
  note.frequency.setValueAtTime(hz, t);
  note.frequency.exponentialRampToValueAtTime(end, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.011);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  note.connect(gain).connect(audio.destination);
  note.start(t);
  note.stop(t + duration);
}

function updateFill() {
  const input = $('#fill');
  input.value = settings.stuffing;
  input.style.setProperty('--pct', ((settings.stuffing - 25) * 100) / 75 + '%');
  $('#percent').value = settings.stuffing + '%';
  stage.style(settings);
}

function describeToy() {
  const name = settings.name;
  $('#rename').title = t('Rename {name}', { name });
  canvas.setAttribute(
    'aria-label',
    t('{name} the plush toy. Use arrow keys to turn, plus or minus to zoom, and space to drop.', { name })
  );
}

function refresh() {
  $('#name').textContent = settings.name;
  friend?.render();
  describeToy();
  $('#edit').hidden = !settings.strokes;
  $('#create').classList.toggle('primary', !settings.strokes);
  $('#create').classList.toggle('disc', !!settings.strokes);
  $('#sound').innerHTML = icon(settings.sound ? 'sound' : 'mute');
  $('#sound').setAttribute('aria-pressed', settings.sound);
  for (const button of all('#colors button')) {
    button.setAttribute('aria-pressed', button.dataset.color === settings.color);
  }
  for (const button of all('#coats button')) {
    const fluffy = button.dataset.coat === 'fluffy';
    button.setAttribute('aria-pressed', fluffy === settings.fluffy);
    sample(button.firstElementChild, settings.color, fluffy, false);
  }
  updateFill();
}

function describeTest() {
  const button = $('#drop');
  button.title = t(result ? 'Repeat drop test' : 'Drop test');
  button.setAttribute('aria-label', button.title);
  $('#drop span').textContent = result ? '' : t(button.disabled ? 'Testing…' : 'Drop test');
}
function clearTest() {
  result = null;
  stage.cancelTest();
  $('#receipt').hidden = true;
  $('#drop').disabled = false;
  describeTest();
}

function customize(change) {
  Object.assign(settings, change);
  refresh();
  sound('switch');
  save();
}

function end(e) {
  if (!gesture || (e && gesture.id !== e.pointerId)) return;
  if (gesture.action === 'bath') bath.stop();
  else {
    stage.release();
    friend?.stop();
  }
  if (canvas.hasPointerCapture(gesture.id)) canvas.releasePointerCapture(gesture.id);
  gesture = null;
}
function choose(next) {
  end();
  tool = next;
  for (const b of all('[data-tool]')) b.setAttribute('aria-pressed', b.dataset.tool === tool);
  canvas.dataset.mode = tool;
  sound('switch');
}

function play() {
  for (const button of all('[data-tool]')) button.onclick = () => choose(button.dataset.tool);
  canvas.onpointerdown = (e) => {
    if (gesture || e.button !== 0 || workshop?.step === 'draw') return;
    canvas.setPointerCapture(e.pointerId);
    const x = e.clientX,
      y = e.clientY;
    if (bath.open) {
      gesture = { id: e.pointerId, x, y, action: 'bath' };
      bath.down(x, y);
      return;
    }
    if ($('#drop').disabled) clearTest();
    const action = stage.start(x, y, e.shiftKey || workshop?.step === 'stuff' ? 'rotate' : tool);
    gesture = { id: e.pointerId, x, y, action };
    if (!workshop?.step) {
      gesture.brushing = action === 'brush' && !!stage.hit(x, y);
      if (action !== 'brush' || gesture.brushing) friend.start(action);
    }
    if (action === 'poke' || action === 'lift') sound(action);
  };
  canvas.onpointermove = (e) => {
    if (!workshop?.step) stage.look(e.clientX, e.clientY);
    if (gesture) {
      if (gesture.id !== e.pointerId) return;
      const dx = e.clientX - gesture.x,
        dy = e.clientY - gesture.y;
      if (gesture.action === 'bath') bath.move(e.clientX, e.clientY, dx, dy);
      else {
        const contact = stage.move(e.clientX, e.clientY, dx, dy, gesture.action);
        if (!workshop?.step) {
          if (gesture.action !== 'brush') friend.move(dx, dy);
          else if (contact > 0) {
            if (!gesture.brushing) friend.start('brush');
            gesture.brushing = true;
            friend.move(dx * contact, dy * contact);
          }
        }
      }
      gesture.x = e.clientX;
      gesture.y = e.clientY;
      return;
    }
    if (workshop?.step || bath.open) return;
    const hit = stage.hit(e.clientX, e.clientY);
    canvas.dataset.mode =
      (hit || tool === 'brush') && !(tool === 'poke' && hit?.endsWith('ear')) ? tool : '';
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = end;
  window.addEventListener('blur', () => end());
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (workshop?.step || bath.open) return;
      stage.scale(Math.exp(-Math.max(-90, Math.min(90, e.deltaY)) * 0.00165));
    },
    { passive: false }
  );
  $('#closer').onclick = () => stage.scale(1.16);
  $('#farther').onclick = () => stage.scale(1 / 1.16);
  $('#reset').onclick = () => {
    end();
    clearTest();
    stage.reset();
    friend.reset();
    sound('switch');
  };
  $('#drop').onclick = () => {
    end();
    clearTest();
    if (window.innerHeight <= 585) panel(false);
    sound('lift');
    $('#drop').disabled = true;
    describeTest();
    stage.drop((test) => {
      result = test;
      friend.start('drop');
      friend.stop();
      $('#drop').disabled = false;
      describeTest();
      $('#receipt').hidden = false;
      if (window.innerHeight <= 585) panel(true);
      sound('switch');
    });
  };
  canvas.onkeydown = (e) => {
    if (workshop?.step || bath.open) return;
    const actions = {
      ArrowLeft: () => stage.rotate(-0.2),
      ArrowRight: () => stage.rotate(0.2),
      '+': () => stage.scale(1.1),
      '=': () => stage.scale(1.1),
      '-': () => stage.scale(0.91),
      ' ': () => $('#drop').click(),
      Home: () => $('#reset').click(),
    };
    if (Object.hasOwn(actions, e.key)) {
      e.preventDefault();
      actions[e.key]();
    }
  };
}

function panel(open) {
  $('#options').classList.toggle('open', open);
  $('.veil').hidden = !open;
  $('#customize').setAttribute('aria-expanded', open);
  if (open) $('#collapse').focus();
}

function options() {
  $('#customize').onclick = () => panel(!$('#options').classList.contains('open'));
  $('#collapse').onclick = $('.veil').onclick = () => panel(false);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') panel(false);
  });
  window.addEventListener('resize', () => {
    if (getComputedStyle($('#customize')).display === 'none') panel(false);
  });
  for (const [name, color] of palette) {
    const b = document.createElement('button');
    const describeColor = () => {
      b.title = t(name);
      b.setAttribute('aria-label', b.title);
    };
    describeColor();
    onLanguage(describeColor);
    b.dataset.color = color;
    const swatch = document.createElement('canvas');
    sample(swatch, color);
    b.append(swatch);
    b.onclick = () => customize(settings.accent === color ? { color, accent: settings.color } : { color });
    $('#colors').append(b);
  }
  for (const button of all('#coats button')) {
    button.onclick = () => customize({ fluffy: button.dataset.coat === 'fluffy' });
  }
  $('#fill').oninput = (e) => {
    clearTest();
    settings.stuffing = Number(e.target.value);
    updateFill();
  };
  $('#fill').onchange = save;
  $('#sound').onclick = () => {
    customize({ sound: !settings.sound });
    arcade?.audioChanged();
  };
  $('#rename').onclick = () => {
    $('#newName').value = settings.name;
    $('#naming').showModal();
    $('#newName').select();
  };
  $('#naming form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#newName').value.trim();
    if (!name) {
      $('#newName').focus();
      return;
    }
    customize({ name });
    $('#naming').close();
  };
  $('#help').onclick = () => $('#guide').showModal();
  for (const dialog of all('dialog:not(#confirm)')) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclick = (e) => {
      if (e.target !== dialog) return;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
    };
  }
}

function photos() {
  let image, filename;
  const dialog = $('#photograph'),
    button = $('#save');
  $('#snapshot').onclick = () => preview(false);
  $('#receipt').onclick = () => preview(true);
  function preview(slip) {
    end();
    const capture = stage.snapshot();
    const art = slip ? inspectionSlip(capture, settings, result, language) : capture;
    const file = slip ? 'Fluff-Factory-Test.png' : 'Fluff-Factory.png';
    const description = slip
      ? t('Drop test results for {name}. Squish {squish} percent. Rebound {bounce} percent.', {
          name: settings.name,
          squish: (100 * result.compression).toFixed(1),
          bounce: (100 * result.rebound).toFixed(1),
        })
      : t('Your plush on the sewing table');
    showImage(art, t(slip ? 'Test slip' : 'Snapshot'), file, description);
  }
  function showImage(art, title, file, description = title) {
    image = art;
    filename = file;
    $('#photoTitle').textContent = title;
    $('#print').alt = description;
    $('#print').classList.toggle('slip', image.height > image.width);
    $('#print').src = image.toDataURL();
    button.hidden = !canExportPng();
    $('#manual').textContent = t('Right-click or hold the image to save it.');
    $('#manual').hidden = !button.hidden;
    dialog.showModal();
    sound('switch');
  }
  dialog.onclose = () => {
    image = null;
    $('#print').removeAttribute('src');
  };
  button.onclick = async () => {
    button.disabled = true;
    try {
      const target = image;
      const started = await exportPng(target, filename);
      if (target !== image) return;
      if (started) {
        dialog.close();
        announce(t('Download started'));
      } else $('#manual').hidden = false;
    } catch {
      $('#manual').textContent = t('Allow file saving in Cove or right-click the portrait to save it.');
      $('#manual').hidden = false;
    } finally {
      button.disabled = false;
    }
  };
  return showImage;
}

function selectToy(index, mounted = false) {
  end();
  clearTest();
  const next = toys[index];
  next.sound = settings.sound;
  if (!mounted) {
    try {
      stage.mount(next.strokes ? makePattern(next.strokes) : null, next);
    } catch {
      announce(t('This pattern could not be opened.'));
      return;
    }
  } else stage.reset();
  settings = next;
  active = index;
  friend.reset();
  choose('poke');
  refresh();
  save();
}

async function openStudio() {
  let failed = false;
  const saved = loadSettings().catch(() => {
    failed = true;
    return null;
  });
  try {
    stage = createStage({ canvas, mat: $('#mat'), desk: $('#desk'), frame: $('#frame') }, () => {
      sound('drop');
      if (friend && !$('#drop').disabled) {
        friend.start('drop');
        friend.stop();
      }
    });
  } catch (error) {
    console.error(error);
    bindLanguage((await saved)?.language, () => {});
    $('#error').hidden = false;
    return;
  }
  const data = await saved;
  bindLanguage(data?.language, save);
  onLanguage(() => {
    if (storageMessage) warnStorage(storageMessage);
    $('#status').hidden = true;
    describeToy();
    describeTest();
  });
  let restored;
  try {
    ({ toys, active } = readShelf(data));
    if (Number.isInteger(data?.clawBest) && data.clawBest >= 0 && data.clawBest <= 5) best = data.clawBest;
    restored = readDraft(data?.draft, toys.length);
  } catch {
    failed = true;
    if (!toys) ({ toys, active } = readShelf(null));
  }
  try {
    const current = toys[active];
    if (current.strokes) stage.mount(makePattern(current.strokes), current);
  } catch {
    failed = true;
    active = 0;
    restored = null;
  }
  settings = toys[active];
  if (failed) warnStorage('Cannot load your save. Play is temporary. Original data is untouched.');
  else if (isReadOnly()) warnStorage('Read-only. Changes will not be saved.');
  const boxes = createBoxes(stage, sound);
  const showCard = createCertificate(stage);
  function certificate() {
    end();
    if (!settings.birth) {
      settings.birth = register(toys, 0, true);
      save();
    }
    sound('switch');
    showCard(settings);
  }
  function storeToy(toy, index, mounted = true, caught = false) {
    const { persona, ...design } = toy;
    const savedToy = { ...design, sound: settings.sound };
    const isNew = index < 0;
    if (isNew) {
      delete savedToy.secret;
      delete savedToy.baths;
      if (!caught) delete savedToy.catches;
      savedToy.birth = register(toys, persona ?? toy.birth?.persona);
      index = toys.length;
    }
    toys[index] = savedToy;
    selectToy(index, mounted);
    sound('switch');
    if (mounted) announce(t(isNew ? 'Added to your toy box' : 'Plush updated'));
  }
  function openBoxes(draft, leaveEditor) {
    if (toys.length > capacity) {
      announce(t('Your toy box is full. Remove a plush to make room.'));
      return;
    }
    end();
    try {
      boxes(draft, (choice) => {
        leaveEditor?.();
        storeToy(choice, -1, false);
        certificate();
      });
    } catch (error) {
      announce(t(error.message));
    }
  }
  $('#blind').onclick = () =>
    openBoxes(settings.strokes ? settings : { strokes: [examplePath('bunny')], starter: true });
  $('#birth').onclick = certificate;
  workshop = createWorkshop({
    stage,
    sound,
    announce,
    draftChanged,
    clearDraft: save,
    library: () => ({ toys, active }),
    prepare() {
      end();
      clearTest();
      $('#status').hidden = true;
      panel(false);
    },
    selectToy,
    storeToy,
    openBoxes,
    removeToy(index) {
      toys.splice(index, 1);
      if (active === index) selectToy(0);
      else {
        if (index < active) active--;
        save();
      }
    },
  });
  loaded = !failed;
  window.addEventListener('pagehide', flushDraft);
  $('#toyName').addEventListener('change', () => {
    if (draftTimer !== undefined) save();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushDraft();
  });
  play();
  options();
  friend = createFriend(stage, () => settings, choose, save, sound);
  const showImage = photos();
  bath = createBath({
    stage,
    toy: () => settings,
    sound,
    save,
    showImage,
    start() {
      end();
      clearTest();
      panel(false);
      $('#status').hidden = true;
      friend.pause(true);
    },
    finish() {
      end();
      describeToy();
      friend.pause(false);
      friend.render();
      $('#charms').replaceChildren();
      stage.react('', settings.birth?.persona ?? 0);
    },
  });
  arcade = createArcade({
    library: () => ({ toys, active }),
    showImage,
    record(score) {
      if (score > best) {
        best = score;
        save();
      }
      return best;
    },
    save,
    announce,
    audioContext() {
      if (!settings.sound || !window.AudioContext) return null;
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
      return audio;
    },
    enter() {
      end();
      clearTest();
      panel(false);
      $('#status').hidden = true;
      syncPlay();
    },
    leave() {
      syncPlay();
      friend.render();
    },
    claim(toy) {
      const index = toys.indexOf(toy);
      if (index >= 0) selectToy(index);
      else if (toys.length <= capacity) {
        storeToy(toy, -1, false, true);
        certificate();
      }
    },
  });
  function syncPlay() {
    const playing =
      !document.hidden && !workshop.step && !arcade?.open && !document.querySelector('dialog[open]');
    stage.live(playing);
    friend.pause(!playing || bath.open);
  }
  const viewChanges = new MutationObserver(syncPlay);
  for (const pane of all('dialog,#workshop'))
    viewChanges.observe(pane, { attributes: true, attributeFilter: ['open', 'hidden'] });
  document.addEventListener('visibilitychange', syncPlay);
  refresh();
  if (restored) {
    workshop.restore(restored);
    clearTimeout(draftTimer);
    draftTimer = undefined;
    draftState('saved');
    announce(t('Draft restored'));
  }
  syncPlay();
}
openStudio();
