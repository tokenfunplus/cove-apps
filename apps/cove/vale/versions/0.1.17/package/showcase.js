import { comboFor } from './combos.js';
import { modeText, modeOf } from './cast-types.js';
import { showPortrait } from './portrait.js';
import { turntable } from './turntable.js';
import { demonstrate } from './rehearsal.js';
import { heroes, races, spells } from './engine.js';
import { tr } from './locale.js';
import { badge, spellArt } from './art.js';

const keys = 'QWERT';
const byId = (id) => document.getElementById(id);
const symbol = (path) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>';
const rotate = symbol('M6 8C0 9 0 15 7 16M17 16C24 15 24 9 17 8M10 5h4v10h-4zM3 16l4 0-1-4M19 12l-2 4h4');
const back = symbol('M9 5l-6 6 6 6M3 11h12a6 6 0 0 1 6 6v2');
const magnifier = (zoom) =>
  symbol('M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8' + (zoom ? '' : 'M10 6v8'));
const repeat = symbol('M4 10a8 8 0 1 1 2 8M4 4v6h6');

const play = symbol('M6 3l14 9-14 9Z');

export function createShowcase(audio) {
  const panel = byId('showcase'),
    canvas = byId('heroCanvas'),
    strip = byId('spellStrip');
  const reset = byId('inspectHero'),
    zoom = byId('zoomHero'),
    info = byId('spellInfo');
  const guide = document.createElement('div');
  guide.id = 'comboGuide';
  guide.innerHTML = '<span id="comboKeys"></span><button id="playCombo"></button>';
  info.before(guide);
  const sequence = byId('comboKeys'),
    playCombo = byId('playCombo');
  let race,
    hero,
    slot = null,
    magnified = false,
    portrait = true,
    stopPortrait,
    model,
    stopSpell,
    drag;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function stop() {
    stopPortrait?.();
    stopPortrait = null;
    model?.stop();
    stopSpell?.();
    model = stopSpell = drag = null;
  }
  function controls() {
    const casting = slot != null;
    reset.innerHTML =
      (casting ? back : rotate) + tr(casting ? 'Return to hero' : portrait ? 'Battle model' : 'Hero art');
    reset.title = tr(casting ? 'Return to hero' : portrait ? 'Battle model' : 'Hero art');
    zoom.innerHTML =
      (casting ? repeat : magnifier(magnified)) +
      tr(casting ? 'Replay' : magnified ? 'Full body' : 'Close-up');
    zoom.hidden = slot === 'combo';
    playCombo.innerHTML = (slot === 'combo' ? repeat : play) + tr('Play combo');
    canvas.setAttribute(
      'aria-label',
      slot === 'combo'
        ? tr(heroes[hero].name) + ' · ' + tr(comboFor(hero).role)
        : casting
          ? tr(spells[hero][slot].name)
          : tr(heroes[hero].name) + ' · ' + tr(portrait ? 'Hero art' : 'Rotate with the arrow keys'),
    );
    canvas.tabIndex = casting ? -1 : 0;
  }
  function highlight(i, step = -1) {
    for (const b of strip.children) b.setAttribute('aria-pressed', String(Number(b.dataset.spell) === i));
    for (const k of sequence.children) {
      const index = Number(k.dataset.comboStep);
      k.setAttribute('aria-current', index === step ? 'step' : 'false');
      k.classList.toggle('done', index < step);
    }
  }
  function resume(sound = false) {
    stop();
    if (byId('setup').hidden || byId('modal').open || document.hidden) return;
    const casting = slot != null;
    panel.classList.toggle('casting', casting);
    const combo = comboFor(hero);
    panel.dataset.mode = slot === 'combo' ? 'combo' : casting ? 'spell' : portrait ? 'portrait' : 'model';
    highlight(slot);
    controls();
    info.innerHTML = '<p class="stage-hint"><b>' + tr(combo.role) + '</b> · ' + tr(combo.hint) + '</p>';
    reset.disabled = zoom.disabled = false;
    if (slot === 'combo') {
      const slots = [...combo.keys].map((k) => keys.indexOf(k));
      stopSpell = demonstrate(canvas, race, hero, slots, sound ? audio : null, true, highlight);
    } else if (casting) {
      const a = spells[hero][slot];
      info.innerHTML =
        '<div class="spell-meta">' +
        tr(modeText(a)) +
        ' · ' +
        tr('Level ' + a.level) +
        ' · ' +
        tr(a.mana + ' mana') +
        ' · ' +
        tr('Cooldown') +
        ' ' +
        tr(a.cd + 's') +
        '</div><p>' +
        tr(a.desc) +
        '</p>';
      stopSpell = demonstrate(canvas, race, hero, slot, sound ? audio : null, true);
    } else {
      if (portrait) {
        stopPortrait = showPortrait(canvas, hero, magnified);
        return;
      }
      model = turntable(canvas, race, hero);
      if (model) model.zoom(magnified);
      else {
        const fallback = byId('stage').querySelector('.fallback') || document.createElement('div');
        fallback.className = 'fallback';
        fallback.innerHTML = badge('hero', hero, race);
        byId('stage').append(fallback);
      }
      zoom.disabled = !model;
    }
  }
  function inspect() {
    slot = null;
    magnified = false;
    if (model) {
      model.reset();
      model.zoom(false);
      controls();
      return;
    }
    resume();
  }
  function perform(i) {
    if (i !== 'combo' && !spells[hero][i]) return;
    slot = i;
    magnified = false;
    resume(true);
  }
  function select(nextRace, nextHero, role, requested, direct) {
    const changed = nextHero !== hero || nextRace !== race;
    hero = nextHero;
    race = nextRace;
    if (changed || direct) {
      slot = requested;
      portrait = true;
      magnified = false;
    }
    panel.dataset.hero = hero;
    byId('heroTitle').textContent = tr(heroes[hero].name);
    byId('heroRole').textContent = tr(races[race].name) + '  ·  ' + role;
    sequence.innerHTML = [...comboFor(hero).keys]
      .map(
        (key, step) =>
          '<kbd data-combo-step="' +
          step +
          '" title="' +
          tr(spells[hero][keys.indexOf(key)].name) +
          '">' +
          key +
          '</kbd>',
      )
      .join('');
    strip.title = tr('Select a spell or press Q W E R T to preview.');
    strip.innerHTML = spells[hero]
      .map((a, i) => {
        const name = tr(a.name),
          label =
            (i === 4 ? tr('Ultimate') + ' · ' : '') +
            name +
            ' · ' +
            tr('Level ' + a.level) +
            ' · ' +
            tr(modeText(a));
        return (
          '<button data-spell="' +
          i +
          '" title="' +
          label +
          '" aria-label="' +
          keys[i] +
          ' · ' +
          label +
          '"><span class="spell-face">' +
          spellArt(hero, i) +
          '<kbd>' +
          keys[i] +
          '</kbd></span><span class="spell-name">' +
          name +
          '</span><span class="cast-style" data-method="' +
          modeOf(a) +
          '">' +
          (i === 4 ? tr('Lv 6') + ' · ' : '') +
          tr(modeText(a)) +
          '</span></button>'
        );
      })
      .join('');
    resume(direct && slot != null);
    if (direct && matchMedia('(max-width:760px)').matches) {
      panel.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'instant' : 'smooth' });
    }
  }
  function key(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, select, textarea'))
      return;
    const i = keys.indexOf(event.code?.replace(/^Key/, '') || event.key.toUpperCase());
    if (i >= 0 && !event.repeat) {
      event.preventDefault();
      perform(i);
    }
    if (event.key === 'Escape') inspect();
    if (event.target === canvas && model) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        model.turn(event.key === 'ArrowRight' ? 0.18 : -0.18);
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        zoom.click();
      }
    }
  }
  playCombo.onclick = () => perform('combo');
  strip.onclick = (e) => {
    const b = e.target.closest('button[data-spell]');
    if (b) perform(Number(b.dataset.spell));
  };
  reset.onclick = () => {
    if (slot != null) return inspect();
    portrait = !portrait;
    magnified = false;
    resume();
  };
  zoom.onclick = () => {
    if (slot != null) return perform(slot);
    magnified = !magnified;
    if (portrait) return resume();
    model?.zoom(magnified);
    controls();
  };
  canvas.onpointerdown = (e) => {
    if (!model || e.button !== 0 || drag) return;
    drag = { id: e.pointerId, x: e.clientX };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId || !model) return;
    const dx = e.clientX - drag.x;
    model.turn((dx * 6.3) / canvas.clientWidth);
    drag.x = e.clientX;
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  canvas.onclick = () => {
    if (slot == null && portrait) zoom.click();
  };
  canvas.ondblclick = () => {
    if (!portrait) zoom.click();
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : resume()));
  return { select, stop, resume, key };
}
