import {
  ruler,
  headingIcon,
  settingsPanel,
  tune,
  dossier,
  island,
  guidePage,
  tabs,
  counter,
  archivePage,
  signal,
  example,
  groups,
  nameLabel,
} from './folio.js';
import { atlas, missions, habitats, explain, simulate } from './climate.js';
import { translator, languages } from './words.js';
import { icon, esc } from './icons.js';
import { connect } from './memory.js';
import { sound } from './sound.js';
import { pair, readPair, item, comparison, fields } from './reports.js';
import { daily, localDay } from './daily.js';
import { makeWorld } from './world.js';
import { section } from './profile.js';
import { hillside, rate, crossing, reading } from './passage.js';

const $ = (id) => document.getElementById(id);
const sheet = $('sheet'),
  canvas = $('world'),
  cut = document.createElement('canvas');
cut.id = 'cut';
canvas.after(cut);
const osMotion = matchMedia('(prefers-reduced-motion: reduce)');
const prefs = { lang: 'en', music: 37, fx: 57, mute: false, reduce: osMotion.matches, big: false };
const progress = new Set();
const knobs = [
  ['speed', 'wind', 1, 12, ' m/s'],
  ['humidity', 'drop', 20, 100, '%'],
  ['height', 'mountain', 100, 700, ' m', 5],
  ['evaporation', 'sun', 0, 100, '%'],
  ['temp', 'temp', -12, 32, ' °C'],
];
const pad = (n) => String(n).padStart(2, '0');
const start = (index) => ({
  a: missions[index].start,
  b: missions[index].start,
  m: index,
  recorded: false,
  pin: false,
});
let state = start(0),
  db = {},
  world,
  mode = 'view',
  run = null,
  ride = null,
  t = 3;
let breeze = null;
let site = null,
  days = [];
function civilDay(day) {
  return new Date(day * 86400000).toLocaleDateString(lang(), {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
function dayStart(day) {
  const c = daily(day).start;
  return { m: -2, day, a: c, b: c, pin: false, recorded: false };
}
let dirty = true,
  noticeTimer,
  recent = [],
  editing,
  undo,
  opener,
  records = [],
  handoff,
  pendingPair,
  seen,
  secret = 0,
  profile;
let tr = translator('en');
const lang = () => prefs.lang;
const reduced = () => prefs.reduce || osMotion.matches;
const m = () => (state.m === -2 ? daily(state.day) : missions[state.m]),
  place = () => habitats[state.b.habitat];
const result = () => simulate(state.b),
  hit = () => m()?.won(result()),
  won = () => state.recorded && hit();
const current = () => pair(state.a, state.b, lang());
const number = (type) => [...progress].filter((k) => k.startsWith(type)).length;
const art = (i, cls = '') => '<img class="' + cls + '" src="assets/pip' + i + '.webp" alt="">';
const plate = (i) => '<img class="plate" src="assets/plates' + i + '.webp" alt="">';
function notify(s, reversible = false) {
  clearTimeout(noticeTimer);
  const el = $('notice');
  el.textContent = s;
  el.classList.toggle('reversible', reversible);
  if (reversible) el.insertAdjacentHTML('beforeend', btn('undo', 'restore', 'home'));
  if (sheet.open) sheet.append(el);
  else document.body.append(el);
  el.classList.add('show');
  noticeTimer = setTimeout(
    () => {
      el.classList.remove('show', 'reversible');
      el.replaceChildren();
    },
    reversible ? 6000 : 2900,
  );
}
const sounds = sound(prefs, () => notify(tr('audioError')));
const dirtyFrame = () => {
  dirty = true;
};
function btn(action, key = action, symbol = '', classes = '', attrs = '') {
  const s = tr(key);
  return `<button type="button" class="${classes}" data-act="${action}" ${attrs}>${symbol ? icon(symbol) : ''}<span>${s}</span></button>`;
}
function tool(action, key, symbol, attrs = '') {
  return btn(action, key, symbol, 'tool', 'aria-label="' + tr(key) + '" title="' + tr(key) + '" ' + attrs);
}
function persisted(data = {}) {
  db.persist?.({ state, ...data });
}
function preference(key, value) {
  prefs[key] = value;
  db.persist?.({ [key]: value });
}
function restoreFocus(el) {
  if (!el) return;
  const alternate = el.dataset.act ? document.querySelector('[data-act="' + el.dataset.act + '"]') : null;
  (el.isConnected ? el : alternate)?.focus({ preventScroll: true });
}
function refreshNav() {
  $('nav').innerHTML = `
    <button class="brand" type="button" data-act="guide"><img src="icon.png" alt="">Cloudworks</button>
    <nav>${btn('expeditions', 'expeditions', 'compass')}${btn('atlas', 'atlas', 'book')}${btn('library', 'library', 'library')}</nav>
    <div>${tool('sound', prefs.mute ? 'unmute' : 'mute', prefs.mute ? 'mute' : 'audio')}${tool('settings', 'settings', 'settings')}</div>`;
}
function toolbar() {
  const section = mode === 'section';
  if (mode !== 'view') site = null;
  if (site) $('scene').dataset.site = site;
  else delete $('scene').dataset.site;
  for (let b of document.querySelectorAll('.gauge'))
    b.setAttribute('aria-pressed', String(b.dataset.side === site));
  $('toolbar').innerHTML =
    `<div class="tabs">${['view', 'section', 'drop'].map((k) => btn(k, k, k, '', 'aria-pressed="' + (mode === k) + '" ' + (!world && k !== 'section' ? 'disabled' : ''))).join('')}</div>
  <div class="orbit" ${section ? 'hidden' : ''}>${tool('out', 'minus', 'minus')}${tool('in', 'plus', 'plus')}${tool('home', 'home', 'home')}</div>`;
  canvas.hidden = section;
  cut.hidden = !section;
  $('scene').dataset.mode = mode;
  canvas.setAttribute('aria-label', tr('move'));
  cut.setAttribute('aria-label', tr('section'));
  $('over').innerHTML = ride
    ? `<div class="ride">
    ${tool('ridePause', ride.paused ? 'resume' : 'pause', ride.paused ? 'play' : 'pause')}
    <div><strong id="caption"></strong><input type="range" aria-label="${tr('trail')}" id="timeline" min="0" max="1000" value="${ride.p * 1000}"></div>
    ${tool('rewind', 'replay', 'home')}${tool('view', 'close', 'close')}
    </div>`
    : section
      ? ''
      : site
        ? `<button type="button" id="siteName" data-act="home">${place()[site](lang())} ${icon('close')}</button>`
        : `<span class="drag">${icon('orbit')}${tr('orbit')}</span>`;
  dirtyFrame();
}
function slider(key, symbol, min, max, unit, step = 1) {
  const value = state.b[key];
  return `<label class="knob">${icon(symbol)}<span>${tr(key)}</span>
    <input id="${key}" data-knob="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${tr(key)}">
    <output for="${key}">${value}${unit}</output></label>`;
}
function headline() {
  const active = m();
  $('assignment').innerHTML = `
    <div class="postcard">${plate(state.b.habitat)}
      <button type="button" data-act="expeditions" class="mission"><small>${icon(active ? 'compass' : 'view')} ${state.m === -2 ? civilDay(state.day) : active ? pad(state.m + 1) + ' / 16' : tr('lab')} · ${place().name(lang())}</small>
        <strong>${active ? active.title(lang()) : tr('lab')} ${icon('east')}</strong></button>
    </div>
    <div id="goal"><p>${active ? active.goal(lang()) : tr('labGoal')}</p>
      <button type="button" data-act="hint" aria-label="${tr('hint')}">${art(won() ? 3 : 0)}<span>${tr('hint')}</span></button>
    </div>`;
}
function drawBoard() {
  $('board').innerHTML = `
    <div class="instrument">
      <div id="assignment"></div>
      <div class="controls">
        <div class="wind">
          <b>${tr('wind')}</b>
          ${btn('west', 'west', 'west')}${tool('reverse', 'wind', 'fan')}${btn('east', 'east', 'east')}
        </div>
        ${knobs.map((spec) => slider(...spec)).join('')}
        <div id="actions"></div>
      </div>
    </div>
    <div id="under">${btn('guide', 'model', 'help')}${btn('lab', m() ? 'lab' : 'choose', 'view')}</div>
    ${db.put ? '' : '<p class="volatile">' + tr('volatile') + '</p>'}`;
  headline();
  update();
}
function actionRow() {
  const controls = run
    ? `<div class="track"><span id="clock">00 / 60</span><progress id="timer" max="1" aria-label="${tr('progress')}"></progress></div>
      <div class="buttons">${tool('stop', 'cancel', 'close')}${btn('pause', run.paused ? 'resume' : 'pause', run.paused ? 'play' : 'pause')}${btn('skip', 'skip', 'skip', 'primary')}</div>`
    : `<div class="buttons">
      ${tool('reset', 'restart', 'home')}
      ${btn('run', state.recorded ? 'replay' : 'play', 'play', won() ? 'replay' : 'primary')}
      ${won() ? btn('next', state.m === -2 || state.m === 15 ? 'expeditions' : 'next', 'east', 'primary') : btn('save', 'save', 'save', '', db.put ? '' : 'disabled')}
    </div>
    ${won() ? '<div class="victory">' + icon('check') + tr('done') + btn('save', 'save', 'save', '', db.put ? '' : 'disabled') + '</div>' : ''}`;
  $('actions').innerHTML = controls;
  if (run) updateTime();
}
function updateTime() {
  $('clock').textContent = pad(Math.floor(run.p * 60)) + ' / 60';
  $('timer').value = run.p;
}
function updateMeters(options) {
  const updateText = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  updateText($('sites').querySelector('.readout small'), tr('progress'));
  for (const [i, el] of $('sites').querySelectorAll('.gauge').entries()) {
    const v = reading(options.result[el.dataset.side], i, run.p, options.flow, run.startTime);
    updateText(el.querySelector('strong'), v.water);
    const air = el.querySelectorAll('.air b');
    updateText(air[0], v.cloud);
    updateText(air[1], v.fog);
  }
}
function update() {
  dirtyFrame();
  document.querySelectorAll('[data-knob]').forEach((input, i) => {
    const key = input.id,
      v = state.b[key],
      unit = knobs[i][4];
    input.value = v;
    input.setAttribute('aria-valuetext', v + unit);
    input.style.setProperty('--fill', (100 * (v - input.min)) / (input.max - input.min) + '%');
    input.nextElementSibling.textContent = v + unit;
  });
  const west = state.b.wind < 0;
  for (let k of ['west', 'east'])
    document.querySelector('[data-act=' + k + ']').setAttribute('aria-pressed', k === 'west' ? west : !west);
  $('board').classList.toggle('reverse', west);
  document.querySelector('.wind .tool').style.setProperty('--period', 3.1 / state.b.speed + 's');
  actionRow();
  const r = result();
  const gauges = ['west', 'east'].map((key) => {
    const s = r[key],
      water = s.snow ? 'snow' : 'rain';
    return `<button type="button" class="gauge" data-act="site" data-side="${key}" aria-pressed="${key === site}">
      <div class="amount">${icon(s[water] ? water : s.fog ? 'fog' : s.cloud ? 'cloud' : 'sun')}<div><b>${place()[key](lang())}</b>
      <span>${tr(water)} <strong>${s[water].toFixed(1)}</strong> mm</span></div></div>
      <div class="air"><span>${tr('cloud')} <b>${s.cloud}%</b></span><span>${tr('fog')} <b>${s.fog}%</b></span></div></button>`;
  });
  $('sites').innerHTML = `<div class="gaugeBar">${gauges.join('')}
    <div class="readout"><small>${hit() && !state.recorded ? icon('check') + tr('ready') : tr(state.recorded ? 'recorded' : 'meters')}</small>
    ${btn('compare', 'compare', 'compare', 'compare')}</div></div>
    <button type="button" data-act="why" id="reason">${icon('wind')}<span>${explain(state.b, lang())}</span></button>`;
}
function refresh() {
  const focus = document.activeElement;
  document.documentElement.lang = lang();
  tr = translator(lang());
  document.body.classList.toggle('big', prefs.big);
  document.body.classList.toggle('reduced', reduced());
  refreshNav();
  toolbar();
  drawBoard();
  restoreFocus(focus);
}
function switchMode(key) {
  if (key === 'drop') breeze = null;
  if (!world && key !== 'section') return;
  if (!reduced() && mode !== key && (mode === 'section' || key === 'section')) {
    const next = key === 'section' ? cut : canvas;
    next.animate(
      [
        { opacity: 0.42, transform: 'scale(.976)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 265, easing: 'ease-out' },
    );
  }
  mode = key;
  ride = key === 'drop' ? { paused: reduced(), p: reduced() ? 0.44 : 0 } : null;
  toolbar();
}
function apply(next, resetView = true) {
  breeze = null;
  undo = state;
  run = null;
  state = next;
  if (resetView) {
    site = null;
    switchMode(world ? 'view' : 'section');
    world?.home();
  }
  refresh();
  persisted();
}
function change(key, value, keepUndo = false) {
  if (state.b[key] === value) return;
  if (!keepUndo) undo = state;
  if (state.m === 0 && key === 'wind' && !ride && !reduced()) {
    const last = result();
    if (breeze) {
      const flow = hillside(state.b, last, breeze.seconds, breeze.previous);
      last.west.cloud = flow.sides[0].cover * 100;
      last.east.cloud = flow.sides[1].cover * 100;
    }
    breeze = { seconds: 0, previous: { c: state.b, result: last } };
    if (site) {
      site = null;
      switchMode('view');
    }
  } else breeze = null;
  if ($('notice').classList.contains('reversible')) {
    $('notice').className = '';
    $('notice').replaceChildren();
  }
  state = {
    ...state,
    a: state.recorded && !state.pin ? state.b : state.a,
    b: { ...state.b, [key]: value },
    recorded: false,
  };
  run = null;
  if (ride) {
    ride.p = reduced() ? 0.44 : 0;
    ride.paused = reduced();
    toolbar();
  }
  if ($('goal').querySelector('img').src.endsWith('pip3.webp')) headline();
  update();
}
function finish() {
  if (!run) return;
  breeze = null;
  const activeFocus = $('actions').contains(document.activeElement);
  run = null;
  state = { ...state, recorded: true };
  const found = {},
    r = result();
  if (hit() && state.m === -2) {
    days = [...new Set([...days, state.day])].sort((a, b) => a - b).slice(-30);
    found.days = days;
  } else if (hit()) found['mission' + state.m] = true;
  recent = [];
  atlas.forEach((n, i) => {
    const key = 'note' + i;
    if (n.discover(state.b, r) && !progress.has(key)) {
      found[key] = true;
      recent.push(i);
    }
  });
  Object.keys(found).forEach((k) => progress.add(k));
  persisted(found);
  headline();
  update();
  if (activeFocus)
    document.querySelector('[data-act=' + (won() ? 'next' : 'run') + ']')?.focus({ preventScroll: true });
  if (won()) sounds.tick('done');
  const labels = [m() ? tr(won() ? 'done' : 'try') : tr('recorded')];
  if (recent.length) labels.push(tr('new') + ' +' + recent.length);
  notify(labels.join(' · '));
}
function begin() {
  if (run) return;
  if (ride) switchMode('view');
  if (state.m === 0 && !reduced()) {
    if (site) {
      site = null;
      switchMode('view');
    }
    // A quick press on Run continues a turn already in progress.
    if (!breeze || breeze.seconds * rate(state.b) > 2.2) breeze = { seconds: 0 };
  }
  run = { p: 0, paused: false, startTime: (breeze?.seconds || 0) * rate(state.b) };
  dirtyFrame();
  if (reduced()) return finish();
  actionRow();
  document.querySelector('[data-act=pause]').focus({ preventScroll: true });
}
function stop() {
  run = null;
  breeze = null;
  update();
}
let last = 0;
function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden || sheet.open) {
    last = now;
    return;
  }
  const elapsed = (now - last) / 1000;
  if (!dirty && elapsed < (canvas.clientWidth < 480 && !run && !ride && !breeze ? 0.049 : 0.032)) return;
  last = now;
  const dt = Math.min(0.3, elapsed);
  const still = reduced();
  if (!still && !(ride?.paused || run?.paused)) t += dt;
  if (still) breeze = null;
  if (breeze && !run?.paused) {
    breeze.seconds += dt;
    if (breeze.seconds * rate(state.b) >= crossing) breeze = null;
    dirty = true;
  }
  if (run && !run.paused) {
    run.p = Math.min(1, run.p + (dt / crossing) * (state.m === 0 ? Math.min(1, rate(state.b)) : 1));
    updateTime();
    if (run.p >= 1 || still) finish();
  }
  if (ride) {
    if (!ride.paused) {
      ride.p = Math.min(1, ride.p + dt / 12);
      if (ride.p === 1) {
        ride.paused = true;
        toolbar();
      }
    }
    $('timeline').value = Math.round(ride.p * 1000);
    const front = result()[state.b.wind > 0 ? 'west' : 'east'],
      wet = front.snow || front.rain;
    const stage =
      ride.p < 0.15
        ? 'vapor'
        : ride.p < 0.37
          ? 'carried'
          : ride.p < 0.54 && front.cloud
            ? 'condense'
            : wet
              ? ride.p < 0.86
                ? front.snow
                  ? 'flakes'
                  : 'falling'
                : 'return'
              : ride.p < 0.76
                ? 'leeward'
                : 'escape';
    if ($('caption').textContent !== tr(stage)) $('caption').textContent = tr(stage);
  }
  if (!dirty && (run?.paused || ride?.paused || (still && !run && !ride))) return;
  dirty = false;
  const options = {
    c: state.b,
    result: result(),
    t,
    progress: run?.p ?? 1,
    ride: ride?.p ?? null,
    site,
    recorded: state.recorded,
    smooth: !still && !run?.paused && !ride?.paused,
  };
  if (state.m === 0 && !ride) {
    options.flow = hillside(state.b, options.result, breeze?.seconds ?? 10, breeze?.previous);
  }
  if (run) updateMeters(options);
  if (mode === 'section') profile(options, lang(), tr);
  else world.render(options);
}

function dialog(title, body, foot = '', name = '') {
  ++libraryRequest;
  if (!sheet.open) opener = document.activeElement;
  document.body.append($('notice'));
  sheet.className = name;
  sheet.dataset.page = title;
  sheet.setAttribute('aria-labelledby', 'sheetTitle');
  sheet.innerHTML = `<div class="heading"><span class="medal">${icon(headingIcon[title] || 'view')}</span><h2 id="sheetTitle">${tr(title)}</h2>${ruler}${tool('close', 'close', 'close')}</div>
    <div class="scroll" tabindex="0" role="region" aria-labelledby="sheetTitle">${body}</div>${foot ? '<footer>' + foot + '</footer>' : ''}`;
  if (!sheet.open) sheet.showModal();
  sheet.querySelector('.scroll').scrollTop = 0;
  (sheet.querySelector('input[type="text"]') || sheet.querySelector('button')).focus({ preventScroll: true });
}
function close() {
  ++libraryRequest;
  document.body.append($('notice'));
  sheet.close();
  sheet.replaceChildren();
  restoreFocus(opener);
  opener = null;
  handoff = null;
  dirtyFrame();
  if (pendingPair) queueMicrotask(showPendingPair);
}
sheet.addEventListener('cancel', (e) => {
  e.preventDefault();
  close();
});
sheet.addEventListener('click', (e) => {
  if (e.target !== sheet) return;
  const { left, right, top, bottom } = sheet.getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) close();
});
// Point to a mission or focus it to read its objective before switching boxes.
function missionPreview(e) {
  const tile = e.target.closest('.level');
  if (!tile) return;
  const id = Number(tile.dataset.index);
  const heading = tile.parentNode.querySelector('.local b');
  const region = habitats[Math.floor(id / 4)];
  const preview = e.type === 'pointerover' || e.type === 'focusin';
  if (e.type === 'pointerout' && tile.matches(':focus-visible')) return;
  heading.replaceChildren(preview ? missions[id].title(lang()) : region.name(lang()));
  const sub = document.createElement('small');
  if (preview) sub.className = 'mission-preview';
  sub.textContent = preview ? missions[id].goal(lang()) : region.west(lang()) + ' · ' + region.east(lang());
  heading.append(sub);
}
for (const event of ['focusin', 'focusout', 'pointerover', 'pointerout']) {
  sheet.addEventListener(event, missionPreview);
}
sheet.addEventListener(
  'toggle',
  (e) => {
    if (e.target.matches('details[open]')) {
      requestAnimationFrame(() => {
        if (e.target.open && e.target.isConnected) e.target.scrollIntoView({ block: 'nearest' });
      });
    }
  },
  true,
);
function expeditions(free = false) {
  const title = free ? 'choose' : 'expeditions';
  const content = habitats
    .map(
      (h, i) => `<section>
    <button type="button" class="local" data-act="${free ? 'free' : 'mission'}" data-index="${free ? i : 4 * i}">
      ${plate(i)}<span class="roman">${tabs[i]}</span><b>${h.name(lang())}<small>${h.west(lang())} · ${h.east(lang())}</small></b>${free ? icon('east') : '<span class="tiles-done">' + Array.from({ length: 4 }, (_, j) => '<i class="' + (progress.has('mission' + (i * 4 + j)) ? 'found' : '') + '"></i>').join('') + '</span>'}
    </button>
    ${
      free
        ? ''
        : missions
            .slice(i * 4, i * 4 + 4)
            .map((task, j) => {
              const n = i * 4 + j;
              return `<button type="button" class="level" aria-label="${esc(task.title(lang()))} · ${esc(task.goal(lang()))}" data-act="mission" data-index="${n}" aria-pressed="${n === state.m}">
        <small>${pad(n + 1)}</small>${task.title(lang())}${progress.has('mission' + n) ? icon('check') : icon('east')}</button>`;
            })
            .join('')
    }
    </section>`,
    )
    .join('');
  const today = localDay(),
    task = daily(today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = today - 6 + i,
      complete = days.includes(d);
    return (
      '<span title="' +
      civilDay(d) +
      '" class="' +
      (complete ? 'collected' : '') +
      '">' +
      (complete ? icon('check') : new Date(d * 86400000).getUTCDate()) +
      '</span>'
    );
  }).join('');
  const special = `<button type="button" data-act="today" class="daily"><span class="bird-frame">${art(1)}</span>
    <div><b>${tr('daily')} · ${civilDay(today)}</b><small>${habitats[task.habitat].name(lang())} · ${task.goal(lang())}</small></div>
    <div class="week"><small>${tr('week')}</small><div>${week}</div></div>
    </button>`;
  dialog(
    title,
    (free ? '' : special) + '<div class="places">' + content + '</div>',
    free
      ? btn('expeditions', 'expeditions', 'compass')
      : counter(number('mission'), 16) + btn('lab', 'lab', 'view', 'primary'),
    'wide',
  );
}
function fieldGuide(chapter = 0, focusTab = false) {
  dialog(
    'atlas',
    archivePage(chapter, lang(), progress, recent),
    counter(number('note'), atlas.length) + btn('guide', 'model', 'help'),
    'wide',
  );
  recent = [];
  if (focusTab) sheet.querySelector('[data-act=chapter][aria-pressed=true]').focus({ preventScroll: true });
}
function guide(kind) {
  const hint = kind === 'hint' && m();
  const text = hint ? m().hint(lang()) : kind === 'why' ? explain(state.b, lang()) : tr('help');
  dialog(
    hint ? 'hint' : 'guide',
    guidePage(state.b, lang(), text, hint, !!world),
    btn('atlas', 'atlas', 'book') + btn('close', 'close', '', 'primary'),
  );
}
function settings() {
  dialog(
    'settings',
    settingsPanel(prefs, osMotion.matches),
    btn('guide', 'guide', 'help') + btn('close', 'close', '', 'primary'),
  );
}
function boxForm(row) {
  editing = row;
  const title = row?.title || place().name(lang()) + ' · ' + state.b.height + ' m';
  dialog(
    row ? 'replace' : 'save',
    nameLabel((row?.state || state).b, lang(), title),
    btn('close', 'cancel') + btn('store', 'store', 'save', 'primary'),
  );
  $('title').select();
  $('title').scrollIntoView({ block: 'nearest' });
}
let libraryRequest = 0;
async function library(more = false) {
  const ticket = ++libraryRequest;
  const rows = await db.list(more ? records.at(-1).id : Number.MAX_SAFE_INTEGER);
  if (ticket !== libraryRequest) return;
  const page = rows.slice(0, 24);
  if (more) records.push(...page);
  else records = page;
  const cards = records
    .map(
      (row, i) => `<div class="file">
    <button type="button" data-act="load" data-index="${i}">${dossier(row, lang())}
    </button>${tool('rename', 'replace', 'edit', 'data-index="' + i + '"')}${tool('delete', 'delete', 'delete', 'data-index="' + i + '"')}</div>`,
    )
    .join('');
  dialog(
    'library',
    cards ||
      `<div class="empty-drawer"><div class="shelf">${island(state.b.habitat)}${art(2)}</div><p>${tr('empty')}</p></div>`,
    (rows.length === 25 ? btn('more') : '') + btn('save', 'save', 'save', 'primary'),
  );
  if (more) sheet.querySelectorAll('.file')[records.length - page.length]?.scrollIntoView({ block: 'start' });
}
function canReview() {
  const sdk = window.cove;
  return sdk?.supports?.('ui.reviewContext') && typeof sdk.ui?.reviewContext === 'function';
}
function reportButton() {
  return canReview()
    ? btn('share', 'share', 'share', 'primary')
    : btn('share', 'textReport', 'book', 'primary');
}
function compare(saved) {
  const data = saved || current();
  const action = saved
    ? btn('close', 'cancel') + btn('apply', 'apply', 'view', 'primary')
    : btn('pin', state.pin ? 'unpin' : 'base', 'save') + tool('swap', 'swap', 'swap') + reportButton();
  dialog(
    saved ? 'snapshot' : 'pair',
    (saved ? signal(tr('handoffNote'), 1) : '') + comparison(data) + '<div id="fallback"></div>',
    action,
    'wide',
  );
  // Compare positions against the full range of each physical control.
  sheet.querySelectorAll('.report-inputs tbody tr').forEach((row, i) => {
    const knob = knobs.find(([id]) => id === fields[i + 1]);
    if (!knob) return;
    const [key, , min, max] = knob;
    row.querySelectorAll('td').forEach((cell, j) => {
      const level = (((j ? data.b : data.a)[key] - min) / (max - min)) * 100;
      cell.insertAdjacentHTML('beforeend', '<i aria-hidden="true" style="--level:' + level + '%"></i>');
    });
  });
}
function fallback(reason = 'manual') {
  $('fallback').innerHTML =
    signal(tr(reason), 2) +
    '<label><span class="sr">' +
    tr('textReport') +
    '</span><textarea readonly id="manual" rows="6"></textarea></label>';
  const report = $('manual');
  const { content } = item(current());
  // The final line restores an interactive Chat card. Plain text only needs
  // the human-readable readings and the question.
  report.value = reason === 'manual' ? content.split('\nCW1 ')[0] : content;
  report.focus();
  report.select();
  report.scrollTop = 0;
  $('fallback').scrollIntoView({ block: 'nearest' });
}
function showPendingPair() {
  if (!pendingPair || (sheet.open && !handoff)) return;
  handoff = pendingPair;
  pendingPair = null;
  compare({ ...handoff, lang: lang() });
}
function contextChanged({ handoff: h }) {
  const share = sheet.querySelector('[data-act=share]');
  if (share && share.textContent !== tr(canReview() ? 'share' : 'textReport')) {
    const focused = document.activeElement === share;
    share.outerHTML = reportButton();
    if (focused) sheet.querySelector('[data-act=share]').focus({ preventScroll: true });
  }
  if (!h || seen === h.id) return;
  seen = h.id;
  const data = readPair(h.snapshot);
  if (!data) return;
  let incoming = data;
  if (h.text && h.text !== 'original') {
    try {
      const next = pair(data.a, JSON.parse(h.text), data.lang);
      if (next && Object.keys(data.b).every((k) => k === 'wind' || k === 'height' || data.b[k] === next.b[k]))
        incoming = next;
    } catch {
      /* Keep the approved pair if a trial was unreadable. */
    }
  }
  // Never replace a dialog the user is editing. Keep the most recent
  // activation in memory until they save or dismiss their current work.
  pendingPair = incoming;
  showPendingPair();
}

async function handle(button) {
  const { act: k, index, lang: code } = button.dataset;
  if (k !== 'undo' && $('notice').classList.contains('reversible')) {
    $('notice').className = '';
    $('notice').replaceChildren();
  }
  const i = Number(index);
  if (k !== 'sound') sounds.tick(k);
  if (code) {
    preference('lang', code);
    refresh();
    settings();
    sheet.querySelector('[data-lang="' + code + '"]').focus();
    return;
  }
  if (k === 'sound') {
    preference('mute', !prefs.mute);
    sounds.tick(k);
    refreshNav();
    restoreFocus(button);
    return;
  }
  if (k === 'settings') return settings();
  if (k === 'expeditions' || k === 'lab') return expeditions(k === 'lab');
  if (k === 'atlas')
    return fieldGuide(
      Math.max(
        0,
        groups.findIndex((group) => group.some((index) => recent.includes(index))),
      ),
    );
  if (k === 'chapter') return fieldGuide(i, true);
  if (k === 'example') {
    close();
    apply(example(i));
    notify(tr('trialReady'), true);
    return;
  }
  if (k === 'hint' || k === 'guide' || k === 'why') {
    if (k === 'hint' && ++secret === 5) {
      dialog(
        'pip',
        '<div class="letter">' + art(1) + '<p>' + tr('secret') + '</p></div>' + plate(3),
        btn('free', 'lab', 'east', 'primary', 'data-index="3"'),
      );
      return;
    }
    return guide(k);
  }
  if (k === 'close') return close();
  if (k === 'today') {
    close();
    return apply(dayStart(localDay()));
  }
  if (k === 'mission' || k === 'free') {
    close();
    if (k === 'mission') return apply(start(i));
    const c = state.b.habitat === i ? state.b : missions[4 * i].start;
    return apply({ ...start(4 * i), a: c, b: c, m: -1 });
  }
  if (k === 'next') return state.m === 15 || state.m === -2 ? expeditions() : apply(start(state.m + 1));
  if (k === 'run') return begin();
  if (k === 'stop') {
    stop();
    notify(tr('stopped'));
    return;
  }
  if (k === 'skip') return finish();
  if (k === 'pause' && run) {
    run.paused = !run.paused;
    actionRow();
    restoreFocus(button);
    return;
  }
  if (k === 'undo') {
    if (undo) apply(undo);
    notify(tr('undo'));
    return;
  }
  if (k === 'reset') {
    const previous = state;
    apply(
      state.m === -2 ? dayStart(state.day) : m() ? start(state.m) : { ...start(state.b.habitat * 4), m: -1 },
    );
    undo = previous;
    notify(tr('restart'), true);
    return;
  }
  if (k === 'west' || k === 'east' || k === 'reverse') {
    change('wind', k === 'reverse' ? -state.b.wind : k === 'west' ? -1 : 1);
    return persisted();
  }
  if (k === 'site') {
    if (!world) return guide('why');
    site = site === button.dataset.side ? null : button.dataset.side;
    world.home();
    switchMode('view');
    return;
  }
  if (k === 'home') {
    site = null;
    world?.home();
    switchMode('view');
    return;
  }
  if (k === 'out' || k === 'in') {
    world?.scale(k === 'out' ? -0.12 : 0.12);
    if (ride) switchMode('view');
    return;
  }
  if (k === 'view' || k === 'section' || k === 'drop') {
    if (run && k === 'drop') stop();
    site = null;
    switchMode(k);
    restoreFocus(button);
    return;
  }
  if ((k === 'ridePause' || k === 'rewind') && ride) {
    if (k === 'rewind' || ride.p >= 1) {
      ride.p = 0;
      ride.paused = false;
    } else ride.paused = !ride.paused;
    toolbar();
    restoreFocus(button);
    return;
  }
  if (k === 'compare') return compare();
  if (k === 'swap') {
    breeze = null;
    const same = state.b.habitat === state.a.habitat;
    undo = state;
    state = { ...state, a: state.b, b: state.a, recorded: false, pin: true, m: same ? state.m : -1 };
    run = null;
    site = null;
    switchMode(world ? 'view' : 'section');
    refresh();
    persisted();
    compare();
    sheet.querySelector('[data-act=swap]').focus();
    return;
  }
  if (k === 'pin') {
    state = { ...state, pin: !state.pin, a: state.pin ? state.a : state.b };
    persisted();
    close();
    if (state.pin) notify(tr('pinned'));
    return;
  }
  if (k === 'apply' && handoff) {
    const { a, b } = handoff;
    close();
    apply({ a, b, m: -1, recorded: false, pin: true });
    notify(tr('snapshot'), true);
    return;
  }
  if (k === 'share') {
    if (!canReview()) return fallback();
    button.disabled = true;
    try {
      const response = await cove.ui.reviewContext();
      if (!response?.ok && button.isConnected) fallback('reviewFailed');
    } catch {
      if (button.isConnected) fallback('reviewFailed');
    } finally {
      button.disabled = false;
    }
    return;
  }
  if (k === 'library' || k === 'more') return db.list ? library(k === 'more') : notify(tr('volatile'));
  if (k === 'save' || k === 'rename') return boxForm(k === 'rename' ? records[i] : null);
  if (k === 'store') {
    const title = $('title').value.trim();
    if (!title) {
      $('saveError').innerHTML = icon('edit') + tr('required');
      $('title').setAttribute('aria-invalid', 'true');
      $('saveError').scrollIntoView({ block: 'nearest' });
      $('title').focus();
      return;
    }
    const row = editing;
    button.disabled = true;
    try {
      const changed = await db.put(title, state, row);
      if (!button.isConnected) return;
      if (row && !pendingPair) await library();
      if (!row || pendingPair) close();
      notify(tr(changed ? 'saved' : 'changedBox'));
    } catch {
      button.disabled = false;
    }
    return;
  }
  if (k === 'load') {
    const snapshot = records[i].state;
    close();
    apply(snapshot);
    notify(tr('load') + ' · ' + habitats[snapshot.b.habitat].name(lang()), true);
    return;
  }
  if (k === 'delete') {
    const row = records[i];
    editing = row;
    return dialog(
      'deleteBox',
      '<div class="removal">' + dossier(row, lang()) + '</div>' + signal(tr('confirmDelete'), 2),
      btn('library', 'cancel') + btn('remove', 'delete', 'delete', 'danger', 'data-index="' + i + '"'),
    );
  }
  if (k === 'remove') {
    button.disabled = true;
    try {
      const changed = await db.remove(editing);
      if (button.isConnected) {
        await library();
        notify(tr(changed ? 'removed' : 'changedBox'));
      }
    } finally {
      button.disabled = false;
    }
  }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && !b.disabled) handle(b).catch(() => notify(tr('error')));
});
let activeKnob;
document.addEventListener('input', (e) => {
  const el = e.target,
    { knob, pref } = el.dataset;
  if (knob) {
    change(knob, el.valueAsNumber, activeKnob === knob);
    activeKnob = knob;
  }
  if (el.id === 'title') {
    $('name-limit').textContent = el.value.length + ' / 80';
    if (el.value.trim()) {
      $('saveError').textContent = '';
      el.removeAttribute('aria-invalid');
    }
  }
  if (pref && el.type === 'range') {
    prefs[pref] = el.valueAsNumber;
    tune(el);
    sounds.sync();
  }
  if (el.id === 'timeline' && ride) {
    ride.p = el.valueAsNumber / 1000;
    ride.paused = true;
    dirtyFrame();
  }
});
document.addEventListener('change', (e) => {
  const el = e.target,
    { knob, pref } = el.dataset;
  if (knob) {
    activeKnob = null;
    persisted();
    sounds.tick('adjust');
  }
  if (pref) {
    preference(pref, el.type === 'checkbox' ? el.checked : el.valueAsNumber);
    if (pref === 'reduce' && reduced() && ride) ride.paused = true;
    sounds.tick(pref);
    refresh();
  }
  if (el.id === 'timeline' && ride) {
    toolbar();
    $('timeline').focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (e) => {
  // Enter accepts the candidate first. WebKit may report only 229 at commit.
  if (e.isComposing || e.keyCode === 229) return;
  if (e.target.dataset.act === 'chapter' && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
    const n = Number(e.target.dataset.index);
    fieldGuide(e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (n + (e.key === 'ArrowRight' ? 1 : 3)) % 4, true);
    return;
  }
  if (e.target.dataset.lang && e.key.startsWith('Arrow')) {
    e.preventDefault();
    const codes = Object.keys(languages);
    const next = (codes.indexOf(e.target.dataset.lang) + (/Left|Up/.test(e.key) ? 3 : 1)) % 4;
    sheet.querySelector('[data-lang=' + codes[next] + ']').focus();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'title') {
    e.preventDefault();
    sheet.querySelector('[data-act=store]')?.click();
    return;
  }
  if (sheet.open) return;
  if (e.key === 'Escape') {
    if (run) stop();
    else if (breeze && !site) {
      breeze = null;
      dirtyFrame();
    } else if (ride || site) {
      site = null;
      switchMode('view');
    }
  }
  if ((e.metaKey || e.ctrlKey) && e.key === 'z' && undo) {
    e.preventDefault();
    apply(undo, false);
    notify(tr('undo'));
  }
});
osMotion.addEventListener('change', () => {
  if (reduced() && ride) ride.paused = true;
  refresh();
  if (sheet.open && sheet.dataset.page === 'settings') settings();
});
async function boot() {
  try {
    db = await connect(prefs, progress, () => notify(tr('error')));
  } catch {
    db = {};
  }
  if (db.state) state = db.state;
  days = db.days || [];
  profile = section(cut, dirtyFrame);
  try {
    world = makeWorld(canvas, dirtyFrame);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      world = null;
      switchMode('section');
      notify(tr('fallback'));
    });
    const box = world;
    canvas.addEventListener('webglcontextrestored', () => {
      world = box;
      toolbar();
    });
  } catch {
    mode = 'section';
  }
  refresh();
  if (!world) notify(tr('fallback'));
  new ResizeObserver(dirtyFrame).observe($('stage'));
  requestAnimationFrame(animate);
  if (window.cove) {
    await cove.ready;
    if (cove.supports?.('actions.register') && cove.actions?.register) {
      cove.actions.register('weather.compare', async () => ({ items: [item(current())] }));
    }
    cove.ui.onContextChange?.(contextChanged);
    contextChanged(cove.ui.getContext());
  }
  document.body.dataset.ready = 'yes';
}
boot();
