import { awardCareer, readCareer } from './career.js';
import { honorsTitle, rewardLine, showHonors } from './honors.js';
import { applyRecommendations } from './recommendations.js';
import { guideText, signal } from './field-guide.js';
import { showGrowth } from './growth-panel.js';
import { rankedSpell } from './growth.js';
import { chapters, endings } from './journey.js';
import {
  discovered,
  refreshEndings,
  paths,
  maps,
  single,
  crossroads,
  setupPath,
  campaignDialog,
  soloGuide,
  laneRoute,
} from './adventure.js';
import { readSlot, writeSlot, slots } from './checkpoints.js';
import { createScore } from './score.js';
import { chooseRules, storybook } from './chronicle.js';
import { showFinale } from './finale.js';
import { lore } from './lore.js';
import { omens } from './omens.js';
import { prepareFront } from './objectives.js';
import { showMastery } from './mastery-panel.js';
import { openSpellFinder } from './spell-finder.js';
import { modeOf, modeText, lockTarget } from './cast-types.js';
import { openInventory, itemTip } from './inventory.js';
import { items, prepareInventory } from './items.js';
import { showAtlas } from './atlas.js';
import { createShowcase } from './showcase.js';
import { techPanel } from './tech-panel.js';
import { demonstrate } from './rehearsal.js';
import { language, choose, picker, translate, tr, staticText } from './locale.js';
import { autoSite, produce } from './economy.js';
import { icon, sounds, badge, spellArt, champion, crest } from './art.js';
import { clickPlan } from './input.js';
import { W, H, starts, mapName } from './map.js';
import {
  activateMap,
  updateStats,
  createGame,
  storyChoice,
  prepareScenario,
  command,
  step,
  spells,
  heroes,
  races,
  defs,
  definition,
  heroPools,
  trees,
  techReason,
  eliteKinds,
} from './engine.js';
import { createView, clamp, known } from './view.js';
import { $, hud, help, clock, summary, difficulty, own, selection, availableWorker } from './hud.js';

const setup = { mode: 'classic', race: 0, hero: 0, difficulty: 0, map: 'reach', omen: 'classic' },
  score = createScore(),
  audio = sounds(),
  modal = $('modal'),
  field = $('overlay'),
  map = $('mini');
const slotsByMode = new Map();
let career = readCareer(),
  lastReward,
  careerFailed = false;
let lastSave,
  pendingWrite = Promise.resolve();
let game, view, ui, snapshot, database, anim, previous, refresh, heard;
const keys = new Set();
let smartClicks = true;
const showcase = createShowcase(audio);
modal.addEventListener('close', () => {
  if (!game && !modal.open && !$('setup').hidden) showcase.resume();
  if (!modal.open) score.dim(false);
});
const playing = () => game && !modal.open && game.winner === null;
const units = () => selection(game, ui.ids);
function hideTip() {
  $('tooltip').hidden = true;
}
function dialog(body) {
  score.dim(!!game);
  showcase.stop();
  keys.clear();
  hideTip();
  if (ui) {
    ui.pointer = null;
    ui.drag = null;
    ui.showLife = false;
  }
  $('dialogContent').innerHTML = body;
  translate($('dialogContent'));
  if (!modal.open) modal.showModal();
}
function close() {
  modal.close();
  previous = performance.now();
  if (game) field.focus({ preventScroll: true });
}
function how() {
  dialog(single(game || setup) ? soloGuide(game || setup) : help(game || setup));
  modal.querySelector('.guide-body').focus({ preventScroll: true });
  $('back').onclick = () => (game ? pause() : close());
}
function buttons(key, items) {
  const choices = items.map((name, i) => ({ name, i }));
  const node = $(key);
  node.innerHTML = choices
    .map(
      ({ name, i }) =>
        '<button aria-pressed="' +
        (setup[key] === i) +
        '">' +
        (key === 'race' ? crest(i) : '') +
        '<span>' +
        name +
        '</span></button>',
    )
    .join('');
  translate(node);
  [...node.children].forEach(
    (el, i) =>
      (el.onclick = () => {
        if (setup[key] === i) return;
        setup[key] = i;
        audio.play('pick');
        [...node.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
        if (key === 'race') drawHeroes();
        if (key === 'difficulty') $('easeHint').hidden = i !== 0;
      }),
  );
}
function drawHeroes() {
  const ids = heroPools[setup.race];
  if (!ids.includes(setup.hero)) setup.hero = ids[0];
  $('hero').innerHTML = ids
    .map(
      (id) =>
        '<button data-hero="' +
        id +
        '" aria-pressed="' +
        (id === setup.hero) +
        '">' +
        badge('hero', id, setup.race) +
        '<span>' +
        heroes[id].name +
        '</span><div class="loadout">' +
        spells[id]
          .map(
            (a, i) => '<div data-cast="' + i + '" title="' + tr(a.name) + '">' + spellArt(id, i) + '</div>',
          )
          .join('') +
        '</div></button>',
    )
    .join('');
  translate($('hero'));
  [...$('hero').children].forEach(
    (button, index) =>
      (button.onclick = (event) => {
        setup.hero = ids[index];
        audio.play('pick');
        [...$('hero').children].forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)));
        const slot = event.target.closest('[data-cast]')?.dataset.cast;
        selectionText(slot == null ? null : Number(slot), true);
      }),
  );
  selectionText();
}
function selectionText(slot = null, direct = false) {
  $('perk').textContent = tr(races[setup.race].desc);
  $('talent').textContent = tr(
    [
      'Hammer knight · Stuns enemies and shields allies.',
      'Longbow scout · Slows enemies and heals allies.',
      'Void sorcerer · Drains life and traps enemies.',
    ][setup.hero] || heroes[setup.hero].desc,
  );
  $('passive').innerHTML = '<b>' + tr('Passive') + '</b> ' + tr(heroes[setup.hero].talent);
  const titles = [
    'Lance commander',
    'Storm gryphon',
    'Elder treant',
    'Venom weaver',
    'Twin-axe berserker',
    'Wolf shaman',
    'Ice dragon',
    'Frost bear',
    'Spider queen',
    'Lich lord',
  ];
  const role = setup.hero >= 10 ? tr(titles[setup.hero - 10]) : $('talent').textContent.split(' · ')[0];
  showcase.select(setup.race, setup.hero, role, slot, direct);
}

function openTree() {
  const race = game?.sides[0].race ?? setup.race;
  dialog(
    '<section class="codex tree-book"><header>' +
      crest(race) +
      '<h3>' +
      races[race].name +
      ' · Tech tree</h3><button id="back" aria-label="Close">×</button></header>' +
      techPanel(race, game) +
      '</section>',
  );
  $('back').onclick = () => (game ? pause() : close());
}
function openBook(skills) {
  const { race, hero } = game ? game.sides[0] : setup;
  const title = skills ? heroes[hero].name : races[race].name;
  const artRow = (image, name, copy, stats) =>
    '<article>' +
    image +
    '<div><strong>' +
    name +
    '</strong><p>' +
    copy +
    '</p>' +
    (stats ? '<small>' + stats + '</small>' : '') +
    '</div></article>';
  const force = (kind) => {
    const d = definition(race, kind);
    const parts = [];
    if (d.gold) parts.push(icon('gold') + d.gold);
    if (d.wood) parts.push(icon('wood') + d.wood);
    if (d.time) parts.push(d.time + 's');
    return artRow(
      badge(kind, hero, race),
      d.name,
      d.desc,
      parts.map((p) => '<span>' + p + '</span>').join(''),
    );
  };
  const list = (title, keys) => '<div><h2>' + title + '</h2>' + keys.map(force).join('') + '</div>';
  const body = skills
    ? spells[hero]
        .map((a, i) =>
          artRow(
            spellArt(hero, i),
            '<kbd>' + 'QWERT'[i] + '</kbd> ' + a.name,
            a.desc,
            (a.level === 6 ? 'Ultimate · ' : '') +
              'Level ' +
              a.level +
              ' · ' +
              a.mana +
              ' mana · ' +
              a.cd +
              's · ' +
              modeText(a),
          ),
        )
        .join('') +
      '<div class="gift"><b>Passive</b> ' +
      heroes[hero].talent +
      '</div><p class="resolve-note">Heroes resist stuns and silence. The first lasts up to 1.4s, then up to 0.45s for 4s.</p>'
    : '<div class="muster">' +
      list('Forces', ['worker', 'guard', 'archer', 'siege', eliteKinds[race], ...trees[race].units]) +
      list('Buildings', [
        'keep',
        'barracks',
        'house',
        'tower',
        'forge',
        'outpost',
        ...trees[race].buildings,
      ]) +
      '</div>';
  dialog(
    '<section class="codex ' +
      (skills ? 'skills' : 'forces') +
      '"><header>' +
      (skills ? badge('hero', hero, race) : crest(race)) +
      '<h3>' +
      title +
      '</h3><button id="back" aria-label="Close">×</button></header><div class="pages">' +
      body +
      '</div></section>',
  );
  $('back').onclick = () => (game ? pause() : close());
  if (!skills) return;
  const pages = modal.querySelector('.pages');
  const stage = document.createElement('section');
  stage.className = 'rehearsal';
  stage.innerHTML =
    '<div class="scene"></div><strong></strong><p>' +
    tr('Select a spell or press Q W E R T to preview.') +
    '</p>';
  pages.before(stage);
  const choices = [...pages.querySelectorAll('article')];
  function show(i, withSound = true) {
    const canvas = document.createElement('canvas');
    stage.querySelector('.scene').replaceChildren(canvas);
    stage.querySelector('strong').textContent = tr(spells[hero][i].name);
    choices.forEach((el, j) => el.setAttribute('aria-pressed', String(i === j)));
    demonstrate(canvas, race, hero, i, withSound ? audio : null);
  }
  choices.forEach((el, i) => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.onclick = () => show(i);
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        show(i);
      }
    };
  });
  show(spells[hero].length - 1, false);
}
function saveLabel(saved) {
  const name = heroes[saved.sides[0].hero].name;
  const tag = saved.story
    ? (chapters[saved.story.chapter]?.title ?? saved.story.title)
    : paths[saved.mode ?? 'classic'][0];
  return (
    tr('Continue') +
    ' · ' +
    tr(tag) +
    (saved.lanes?.brawl ? ' · 3v3' : '') +
    ' · ' +
    tr(name) +
    ' · ' +
    clock(saved.time + (saved.story?.elapsed || 0))
  );
}
function setContinue() {
  snapshot = slotsByMode.get(setup.mode);
  $('continue').hidden = !snapshot;
  if (snapshot) $('continue').textContent = saveLabel(snapshot);
  const latest = slotsByMode.get(lastSave);
  $('returnMatch').hidden = !latest;
  if (latest) $('returnMatch').textContent = saveLabel(latest);
  const shelf = document.querySelector('.savedPaths');
  shelf.replaceChildren();
  for (const saved of slotsByMode.values()) {
    const next = document.createElement('button');
    next.className = 'trim';
    next.dataset.resume = saved.mode ?? 'classic';
    next.textContent = saveLabel(saved);
    next.onclick = () => start(saved);
    shelf.append(next);
  }
}
async function load() {
  try {
    if (window.cove) {
      await window.cove.ready;
      const sql = window.cove.sql;
      await sql.migrate([
        [{ sql: 'CREATE TABLE campaign(part INTEGER PRIMARY KEY, data TEXT NOT NULL)' }],
        [{ sql: 'CREATE TABLE preferences(key TEXT PRIMARY KEY, value TEXT NOT NULL)' }],
        [
          {
            sql: 'CREATE TABLE adventures(slot TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(slot, part))',
          },
        ],
      ]);
      const [pref] = await sql.query('SELECT value FROM preferences WHERE key=?', ['language']);
      if (pref && !changedLanguage) applyLanguage(pref.value);
      const [mix] = await sql.query('SELECT value FROM preferences WHERE key=?', ['music']);
      if (mix && !musicChanged) setMusic(mix.value, false);
      database = sql;
      if (changedLanguage) rememberLanguage();
      if (musicChanged) rememberMusic();
    }
    const history = database
      ? (await database.query('SELECT value FROM preferences WHERE key=?', ['honors']))[0]?.value
      : localStorage.getItem('vale.honors');
    career = readCareer(history);
    const found = database
      ? (await database.query('SELECT value FROM preferences WHERE key=?', ['endings']))[0]?.value
      : localStorage.getItem('vale.endings');
    for (const key of (found || '').split(',')) if (Object.hasOwn(endings, key)) discovered.add(key);
    refreshEndings();
    for (const slot of slots) {
      const saved = await readSlot(database, slot);
      if (!saved) continue;
      // Old snapshots lack a match ID. Reopening one must still yield a single award.
      saved.matchId ??= ['legacy', slot, saved.savedAt ?? saved.time, saved.sides[0].hero].join('-');
      slotsByMode.set(slot, saved);
      if (!lastSave || (saved.savedAt || 0) > (slotsByMode.get(lastSave)?.savedAt || 0)) lastSave = slot;
    }
    setContinue();
  } catch {
    $('storage').textContent = tr('Save unavailable');
  }
}
async function save(automatic = false) {
  const button = automatic ? null : $('save');
  const source = game,
    slot = source.mode ?? 'classic';
  if (button) {
    button.disabled = true;
    button.textContent = tr('Saving…');
  }
  try {
    const data = JSON.stringify({ ...source, savedAt: Date.now() });
    const history = source.story?.fate ? [...discovered].join(',') : null;
    const writing = pendingWrite.then(() => writeSlot(database, slot, data, history));
    pendingWrite = writing.catch(() => {});
    await writing;
    slotsByMode.set(slot, JSON.parse(data));
    lastSave = slot;
    setContinue();
    if (button) button.textContent = tr('Saved') + ' · ' + clock(source.time);
    if (automatic && source === game && $('checkpoint')) $('checkpoint').textContent = tr('Story saved');
  } catch {
    if (button) {
      button.disabled = false;
      button.textContent = tr('Save failed · Retry');
    } else if (source === game) {
      if ($('checkpoint')) $('checkpoint').textContent = tr('Save unavailable');
      else announce('Save unavailable', true);
    }
  }
}

function lobby() {
  cancelAnimationFrame(anim);
  game = null;
  ui = null;
  modal.close();
  hideTip();
  keys.clear();
  document.body.classList.remove('play');
  $('arena').hidden = true;
  audio.stopCues();
  score.rest();
  enterLobby();
  selectionText();
  setContinue();
}
function quit() {
  dialog(
    (game.story
      ? '<h3>Leave the adventure?</h3><p>You can continue from your last checkpoint.</p>'
      : '<h3>Leave the battle?</h3><p>Progress since your last manual save will be lost.</p>') +
      '<button class="trim" id="stay">Back</button><button class="trim" id="exit">Leave battle</button>',
  );
  $('stay').onclick = pause;
  $('exit').onclick = lobby;
}
function pause() {
  if (!game || game.winner !== null) return;
  // The command panel may trail the simulation by a frame when the clock stops.
  hud(game, ui);
  dialog(
    '<div class="eyebrow">' +
      mapName(game.map) +
      '</div><h3>Battle paused</h3>' +
      (game.story ? '<p>' + game.story.title + ' · ' + game.story.goal + '</p>' : summary(game)) +
      picker('pauseLanguage') +
      '<button class="primary" id="resume">Resume</button>' +
      (database || !window.cove
        ? '<button class="trim" id="save">Save battle' +
          (snapshot ? ' · Replace ' + clock(snapshot.time) : '') +
          '</button>'
        : '<p>Saving requires a connection to Cove.</p>') +
      '<div class="booklinks"><button class="trim" id="tree">Tech tree</button><button class="trim" id="forces">View roster</button><button class="trim" id="skills">Hero skills</button></div><button class="trim" id="help">Field guide</button><button class="trim" id="sfx">Sound effects · ' +
      ($('sound').getAttribute('aria-pressed') === 'true' ? 'On' : 'Off') +
      '</button><label class="mixLabel"><span>Music</span><input id="mix" type="range" min="0" max="100" step="5"/><output id="mixValue">' +
      score.volume +
      '%</output></label><button class="trim" id="clickSetting">Mouse · ' +
      (smartClicks ? 'Smart click' : 'Classic') +
      '</button><button class="trim" id="quit">Return to setup</button>',
  );
  $('pauseLanguage').onchange = changeLanguage;
  $('resume').onclick = close;
  $('help').onclick = how;
  $('tree').onclick = openTree;
  $('forces').onclick = () => openBook(false);
  $('skills').onclick = () => openBook(true);
  $('mix').value = score.volume;
  $('mix').oninput = () => setMusic($('mix').value);
  $('mix').onchange = rememberMusic;
  $('sfx').onclick = () => {
    toggleSound();
    pause();
  };
  if ($('save')) $('save').onclick = () => save();
  if (single(game)) {
    $('clickSetting').hidden = true;
    $('tree').hidden = true;
    $('forces').hidden = true;
  }
  $('clickSetting').onclick = () => {
    changeClicks();
    pause();
  };
  $('quit').onclick = quit;
}
function persistCareer() {
  const data = JSON.stringify(career);
  pendingWrite = pendingWrite.then(async () => {
    try {
      if (database) {
        await database.transaction([
          {
            sql: 'INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)',
            params: ['honors', data],
          },
        ]);
      } else if (!window.cove) localStorage.setItem('vale.honors', data);
      else throw Error('Profile unavailable');
      careerFailed = false;
    } catch {
      careerFailed = true;
    }
    if ($('retryCareer')) $('retryCareer').hidden = !careerFailed;
  });
}

function recordMatch(chapterClear = false) {
  const result = awardCareer(career, game, game.matchId, {
    chapterClear,
    savedId: slotsByMode.get(game.mode)?.matchId,
  });
  lastReward = result.reward;
  if (lastReward) {
    career = result.profile;
    persistCareer();
  }
}

function honors(fromResults = false) {
  showHonors(career, {
    dialog,
    close: fromResults ? resultPage : close,
    hero: fromResults ? game.sides[0].hero : setup.hero,
    reward: fromResults ? lastReward : null,
  });
}

function finish() {
  audio.stopCues();
  score.rest();
  audio.play(game.winner === 0 ? 'victory' : 'defeat');
  recordMatch();
  resultPage();
}

function resultPage() {
  showFinale(game, dialog, rewardLine(lastReward) || guideText('back'));
  $('openHonors').onclick = () => honors(true);
  $('retryCareer').hidden = !careerFailed;
  $('retryCareer').textContent = guideText('retry');
  $('retryCareer').onclick = persistCareer;
  $('again').onclick = () => {
    if (game.story) {
      close();
      lobby();
      requestStart();
    } else start();
  };
  $('expedition').onclick = () => {
    const nextRace = (setup.race + 1 + Math.floor(Math.random() * (races.length - 1))) % races.length;
    Object.assign(setup, {
      map: maps[(maps.indexOf(game.map) + 1 + Math.floor(Math.random() * (maps.length - 1))) % maps.length],
      race: nextRace,
      hero: heroPools[nextRace][Math.floor(Math.random() * heroPools[nextRace].length)],
      omen: 'random',
    });
    lobby();
    drawSetup();
    $('setup').scrollTop = 0;
  };
  $('end').onclick = lobby;
}
function toggleSound() {
  const on = audio.toggle();
  $('sound').innerHTML = icon(on ? 'sound' : 'mute');
  $('sound').setAttribute('aria-pressed', String(on));
}

let musicChanged = false,
  lastVolume = 55;
function rememberMusic() {
  if (database)
    database
      .execute('INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)', ['music', String(score.volume)])
      .catch(() => {});
  else if (!window.cove)
    try {
      localStorage.setItem('vale.music', String(score.volume));
    } catch {}
}
function setMusic(value, changed = true) {
  if (changed) musicChanged = true;
  score.volume = value;
  if (score.volume) lastVolume = score.volume;
  $('music').setAttribute('aria-pressed', String(!!score.volume));
  if ($('mixValue')) $('mixValue').textContent = score.volume + '%';
}
function showModes() {
  showcase.stop();
  $('setup').hidden = $('titlePage').hidden = true;
  $('crossroads').hidden = $('home').hidden = false;
  $('crossroads').scrollTop = 0;
  setContinue();
}
function pickMode(mode) {
  if (setup.map === 'wilds' && mode !== 'classic') setup.map = 'reach';
  setup.mode = mode;
  drawSetup();
  enterLobby();
  $('setup').scrollTop = 0;
  audio.play('pick');
}
function enterLobby() {
  $('crossroads').hidden = true;
  setContinue();
  $('titlePage').hidden = true;
  $('setup').hidden = $('home').hidden = false;
  showcase.resume();
}
function cover() {
  showcase.stop();
  $('crossroads').hidden = $('setup').hidden = $('home').hidden = true;
  $('titlePage').hidden = false;
  $('titlePage').scrollTop = 0;
}
function showStory(people = false) {
  storybook({
    dialog,
    close,
    setup,
    people,
    pick(race, hero) {
      Object.assign(setup, { race, hero });
      drawSetup();
      enterLobby();
      audio.play('pick');
    },
  });
}
function ruleName() {
  const rule = omens[setup.omen];
  $('selectRule').textContent = tr('Battle rules') + ' · ' + tr(rule.name);
  $('selectRule').title = tr(rule.desc);
}
function notifyRule() {
  const label = $('ruleNotice');
  label.hidden = true;
  if (!game?.omen || game.omen === 'classic') return;
  const rule = omens[game.omen];
  label.innerHTML = '<strong>' + tr(rule.name) + '</strong>' + tr(rule.desc);
  void label.offsetWidth;
  label.hidden = false;
}
function requestStart() {
  if (setup.mode !== 'story' || !slotsByMode.has('story')) return start();
  dialog(
    '<h3>Start a new story?</h3><p>Starting over replaces the story checkpoint. Your skirmish save is safe.</p><button class="primary" id="resumeTale">Continue story</button><button class="trim" id="restartTale">Start adventure</button><button class="trim" id="back">Back</button>',
  );
  $('resumeTale').onclick = () => start(slotsByMode.get('story'));
  $('restartTale').onclick = () => start();
  $('back').onclick = close;
}
function start(saved, carry) {
  $('crossroads').hidden = true;
  audio.stopCues();
  score.rest();
  $('titlePage').hidden = true;
  showcase.stop();
  cancelAnimationFrame(anim);
  if (modal.open) modal.close();
  $('setup').hidden = true;
  $('arena').hidden = false;
  document.body.classList.add('play');
  try {
    game = saved ? structuredClone(saved) : createGame({ ...setup, carry });
    game.matchId ??= carry?.matchId ?? crypto.randomUUID?.() ?? Date.now() + '-' + Math.random();
    if (!saved && game.lanes?.brawl) game.preparing = true;
    game.mode ??= 'classic';
    $('arena').dataset.mode = game.mode;
    game.map ??= 'vale';
    activateMap(game.map, game.seed);
    prepareInventory(game);
    if (saved) prepareScenario(game);
    prepareFront(game);
    setup.previousOmen = game.omen ?? 'classic';
    view ??= createView($('world'), field, map);
    if (saved) {
      for (const side of game.sides) {
        side.tier ??= 1;
        side.tech ??= {};
      }
      for (const e of game.entities)
        if (e.kind === 'hero' && e.hp > 0 && !e.summon) {
          const ratio = e.hp / e.maxHp;
          updateStats(game, e);
          e.hp = e.maxHp * ratio;
        }
      Object.assign(setup, {
        mode: game.mode,
        brawl: !!game.lanes?.brawl,
        race: game.sides[0].race,
        hero: game.sides[0].hero,
        difficulty: game.difficulty,
        omen: game.omen ?? 'classic',
        map: game.map,
      });
      drawSetup();
      setContinue();
    }
    keys.clear();
    const army = single(game) ? own(game, 'hero') : own(game).filter((e) => e.speed && e.kind !== 'worker');
    $('mission').hidden = $('tracking').hidden = !single(game);
    $('tracking').innerHTML = icon('heroFocus');
    $('spend').hidden = !!single(game);
    $('warWatch').hidden = !!game.story;
    $('fieldTalk').hidden = true;
    $('gold').parentElement.title = tr(
      single(game) ? 'Gold for equipment' : 'Gold pays for troops, structures and upgrades.',
    );
    notifyRule();
    ui = {
      follow: !!single(game),
      lane: game.playerLane?.index,
      smart: single(game) || smartClicks,
      ids: army.map((e) => e.id),
      speed: 1,
      groups: {},
      ordered: !!saved,
      opening: !saved && !carry,
    };
    $('clickMode').hidden = !!single(game);
    view.reset(
      (saved || single(game)) && army.length ? army[0] : { x: starts[0].x + 2, z: starts[0].z - 1 },
      game,
    );
    hud(game, ui);
    view.frame(game, ui, true);
    if (ui.opening) {
      if (game.lanes || game.story?.dialog) audio.play('arrival');
      else beginPlay();
    }
    field.focus({ preventScroll: true });
    previous = performance.now();
    refresh = 0;
    heard = new WeakSet([...game.fx, ...(game.flights || [])]);
    if (game.story?.dialog) showBeat(!saved);
    else if (game.story && !saved) save(true);
    anim = requestAnimationFrame(loop);
  } catch (error) {
    console.error(error);
    lobby();
    $('storage').textContent = tr(
      'The 3D battlefield could not start. Check that WebGL 2 and hardware acceleration are enabled.',
    );
  }
}
function loop(now) {
  const dt = clamp((now - previous) / 1000, 0, 0.15);
  previous = now;
  if (!game) return;
  if (!modal.open) {
    advanceLane();
    if (!game.preparing) step(game, dt * ui.speed, view.movement.capture);
    const displayTime = view.movement.present(game);
    autoPan(dt);
    if (game.story?.dialog) {
      view.frame(game, ui, true, displayTime);
      showBeat();
      anim = requestAnimationFrame(loop);
      return;
    }
    if (ui.visit && game.winner === null) {
      const { shop, h, dest } = ui.visit;
      if (h.hp <= 0 || h.dest !== dest || h.order !== 'move') ui.visit = null;
      else if (Math.hypot(h.x - shop.x, h.z - shop.z) <= 4.7) {
        ui.visit = null;
        command(game, [h.id], 'stop');
        view.center(h);
        inventory({ shop });
      }
    }
    for (const f of [...game.fx, ...(game.flights || [])]) {
      if (heard.has(f) || f.start > game.time) continue;
      heard.add(f);
      if (
        !['impact', 'cast', 'spell', 'swing', 'shot', 'fall'].includes(f.kind) ||
        !view.inView(f) ||
        !known(game, f)
      )
        continue;
      audio.battle(f, clamp((2 * view.screen(f).x) / field.clientWidth - 1, -1, 1), ui.speed);
    }
    const fresh = now >= refresh;
    if (fresh) {
      if (single(game)) {
        const hero = own(game, 'hero')[0];
        if (hero && ui.ids[0] !== hero.id) {
          ui.ids = [hero.id];
          ui.mode = null;
          ui.follow = true;
          view.center(hero);
        }
        if (!hero) {
          ui.mode = null;
          delete game.playerLane;
          ui.lane = null;
        }
      }
      const list = units().filter((e) => known(game, e));
      ui.ids = list.map((e) => e.id);
      if ((!list.length && !ui.mode?.automatic) || (ui.mode?.action === 'cast' && list[0]?.kind !== 'hero'))
        ui.mode = null;
      hud(game, ui);
      score.watch(game);
      refresh = now + 90;
    }
    view.frame(game, ui, fresh, displayTime);
    if (game.winner !== null) {
      finish();
      return;
    }
  }
  anim = requestAnimationFrame(loop);
}
function announce(text, negative = false) {
  ui.notice = { text, until: game.time + 2.5 };
  if (negative) audio.play('error');
  refresh = 0;
}
function select(list, center = false) {
  if (single(game)) list = own(game, 'hero');
  ui.march = null;
  ui.panel = null;
  ui.ids = list.map((e) => e.id);
  ui.mode = null;
  ui.notice = null;
  if (center && list.length) view.center(list[0]);
  hideTip();
  audio.play('pick');
  hud(game, ui);
}
function quick(key) {
  let list = key === 'army' ? own(game).filter((e) => e.speed && e.kind !== 'worker') : own(game, key);
  if (!list.length) {
    announce(
      key === 'hero'
        ? 'Hero returning in ' + Math.ceil(game.sides[0].respawn) + 's.'
        : 'No ' + key + ' available.',
      true,
    );
    return;
  }
  if (key !== 'army') {
    if (key === 'worker') list.sort((a, b) => (b.order === 'idle') - (a.order === 'idle'));
    const next = ui.ids.length === 1 ? list.findIndex((e) => e.id === ui.ids[0]) + 1 : 0;
    list = [list[next % list.length]];
  }
  select(list, true);
}
// Consume the cue even when muted. Saved games never arm it on restore.
function beginPlay() {
  if (game.preparing) delete game.preparing;
  if (!ui.opening) return;
  ui.opening = false;
  audio.play('rally');
}
function issue(action, arg, p, gesture = action) {
  const error = command(game, ui.ids, action, arg);
  if (error) {
    announce(error, true);
    return;
  }
  beginPlay();
  if (action === 'train') ui.recruited = game.time;
  if (game.lanes && action !== 'cast') {
    delete game.playerLane;
    ui.lane = null;
  }
  ui.mode = null;
  ui.ordered = true;
  ui.notice = null;
  if (p) view.mark(p, gesture, units());
  if (action === 'train' || action === 'upgrade' || action === 'research')
    announce(definition(game.sides[0].race, arg).name + ' queued.');
  if (action === 'build') announce('Construction ordered. Send more workers to build faster.');
  if (action !== 'cast') audio.play(action === 'build' ? 'build' : 'order');
  hud(game, ui);
  if (action === 'cast') signal($('orders').querySelector('[data-do="cast:' + arg.slot + '"]'));
}
function togglePanel(tab) {
  ui.panel = ui.panel === tab ? null : tab;
  ui.notice = null;
  cancelAim();
  audio.play('pick');
}
function purchase(kind, site) {
  const d = definition(game.sides[0].race, kind);
  const { error, worker } = produce(game, kind, site);
  if (error) {
    announce(error, true);
    return;
  }
  ui.ordered = true;
  ui.mode = null;
  if (worker) {
    if (ui.panel !== 'tech') ui.panel = null;
    view.mark(site, 'build', [worker]);
    announce(d.name + ' started · ' + d.time + 's to build.');
  } else if (d.research) announce('Researching · ' + d.name + ' · ' + d.time + 's');
  else {
    ui.recruited = game.time;
    announce(d.name + ' queued · ' + d.time + 's to train.');
  }
  audio.play(worker ? 'build' : 'order');
  hud(game, ui);
}
function shopping(button) {
  const { tab, item, auto, job } = button.dataset;
  if (tab || button.hasAttribute('data-close')) return togglePanel(tab || null);
  if (job) {
    const e = game.entities.find((e) => e.id === Number(job) && e.team === 0);
    if (e) select([e], true);
    return;
  }
  if (auto) return purchase(auto, autoSite(game, auto));
  if (!item) return;
  if (!defs[item].building) return purchase(item);
  const unavailable = techReason(game, 0, item);
  if (unavailable) return announce(unavailable, true);
  const worker = own(game, 'worker').find((e) => ['idle', 'gather'].includes(e.order));
  if (!worker) return announce('Free a worker or train one first.', true);
  ui.panel = null;
  ui.mode = {
    action: 'build',
    kind: item,
    automatic: true,
    label: 'Place ' + definition(game.sides[0].race, item).name,
  };
  hud(game, ui);
}
function execute(code, manual = false) {
  ui.march = null;
  ui.panel = null;
  if (code === 'sendWorker') {
    const target = units()[0];
    if (!target || !['mine', 'wood'].includes(target.kind)) return;
    const worker = availableWorker(game, target);
    if (!worker) return announce('No workers available. Train one at your keep.', true);
    select([worker]);
    return issue('target', target.id, target, target.kind === 'wood' ? 'chop' : 'mine');
  }
  const [action, arg] = code.split(':');
  let mode = { code, action };
  hideTip();
  if (action === 'train' || action === 'upgrade' || action === 'research') return issue(action, arg);
  if (action === 'hold' || action === 'stop') return issue(action);
  if (action === 'cast') {
    const slot = Number(arg),
      h = units().find((e) => e.kind === 'hero');
    if (!h) return;
    const spell = rankedSpell(game.sides[0], h.level, slot, spells[game.sides[0].hero][slot]);
    if (!spell.range || h.level < spell.level || h.mana < spell.mana || h.cooldowns[slot] > 0)
      return issue('cast', { slot });
    const kind = modeOf(spell);
    if (kind === 'lock' || kind === 'summon') {
      if (!manual || ui.mode?.code === code) {
        const best = kind === 'lock' ? lockTarget(game, h, spell) : null;
        return issue('cast', { slot, target: best?.id }, best || h);
      }
    } else if (ui.mode?.code === code) {
      const friendly = spell.effect === 'spring';
      const targets = game.entities.filter(
        (e) =>
          e.hp > 0 &&
          !['mine', 'wood'].includes(e.kind) &&
          (e.team === 0) === friendly &&
          (!friendly || e.speed) &&
          known(game, e) &&
          Math.hypot(e.x - h.x, e.z - h.z) <= spell.range,
      );
      if (!targets.length) return announce('No enemy in range.', true);
      const score = (e) =>
        targets.reduce(
          (n, a) =>
            n +
            (Math.hypot(e.x - a.x, e.z - a.z) <= spell.radius + a.r
              ? 1 + (friendly ? 1 - a.hp / a.maxHp : 0)
              : 0),
          0,
        ) -
        0.02 * Math.hypot(e.x - h.x, e.z - h.z);
      const best = targets.reduce((a, b) => (score(b) > score(a) ? b : a));
      return commit(best);
    }
    Object.assign(mode, {
      slot,
      kind,
      label: spell.name,
      aim: kind === 'lock' ? 'Choose unit' : kind === 'line' ? 'Aim path' : 'Choose area',
    });
  } else if (action === 'build') {
    const blocked = techReason(game, 0, arg);
    if (blocked) return announce(blocked, true);
    mode.kind = arg;
    mode.label = 'Place ' + definition(game.sides[0].race, arg).name;
  } else mode.label = { attackMove: 'Attack move', move: 'Move', rally: 'Rally point' }[action];
  ui.mode = ui.mode?.code === code ? null : mode;
  audio.play('pick');
  hud(game, ui);
}
function commit(point) {
  const { action, kind, slot } = ui.mode;
  if (ui.mode.automatic) return purchase(kind, point);
  if (action === 'cast' && kind === 'lock') {
    if (!point.id) return announce('Choose a valid unit.', true);
    return issue(action, { slot, target: point.id }, point);
  }
  issue(action, { x: point.x, z: point.z, kind, slot }, point);
}
function cancelAim() {
  ui.mode = null;
  ui.drag = null;
  hideTip();
  hud(game, ui);
}
function changeClicks() {
  smartClicks = !smartClicks;
  const button = $('clickMode');
  button.setAttribute('aria-pressed', String(smartClicks));
  button.querySelector('span').textContent = tr(smartClicks ? 'Smart click' : 'Classic');
  if (ui) {
    ui.smart = smartClicks;
    announce(
      smartClicks
        ? 'Smart click · Click a destination or target to give orders.'
        : 'Classic · Left-click to select. Right-click to give orders.',
    );
    cancelAim();
  }
}
$('clickMode').onclick = changeClicks;
$('intent').onclick = cancelAim;

function act(point, hit, secondary = false, inspect = false) {
  if (ui.mode) {
    if (secondary) return cancelAim();
    return commit(ui.mode.action === 'cast' && hit?.speed ? hit : point);
  }
  if (single(game) && hit?.team === 0 && (hit.kind !== 'hero' || hit.companion)) hit = null;
  const plan = clickPlan(units(), hit, ui.smart && !inspect, secondary);
  if (plan === 'ignore') return;
  if (plan === 'unavailable') return announce('Select troops, a keep or a barracks first.', true);
  if (plan === 'select' || plan === 'clear') return select(hit ? [hit] : []);
  if (plan === 'move' && units().some((e) => e.team === 0 && e.speed && e.kind !== 'worker')) {
    const index = game.objectives.sites.findIndex(
      (site) => Math.hypot(point.x - site.x, point.z - site.z) < 1.65,
    );
    if (index !== -1) return issue('objective', index, game.objectives.sites[index], 'move');
  }
  if (plan === 'move' || plan === 'rally') return issue(plan, point, point);
  issue('target', hit.id, hit, plan);
}
function autoPan(dt) {
  const p = ui.pointer;
  // Never nudge the map while aiming a click or crossing into the command bar.
  const edge = !ui.smart && !!p && !ui.drag && field.clientWidth >= 610;
  const dx =
    Number(keys.has('ArrowRight') || (edge && p.x > field.clientWidth - 8)) -
    Number(keys.has('ArrowLeft') || (edge && p.x < 8));
  const dy =
    Number(keys.has('ArrowDown') || (edge && p.y > field.clientHeight - 8)) -
    Number(keys.has('ArrowUp') || (edge && p.y < 8));
  if (dx || dy) {
    ui.march = null;
    ui.follow = false;
    view.pan(dx * dt * 630, dy * dt * 630);
  } else if (ui.follow && !ui.drag && !ui.mode && single(game)) {
    const h = units()[0];
    if (h?.hp > 0) view.center(h);
  } else if (ui.march) {
    const lead = ui.march;
    if (
      lead.hp <= 0 ||
      !['attackMove', 'pickup', 'move', 'secure', 'attack'].includes(lead.order) ||
      (lead.focus && lead.focus !== game.objectives.boss.id) ||
      ui.mode ||
      ui.drag
    )
      ui.march = null;
    else view.center(lead);
  }
}
function pos(event, canvas = field) {
  const b = canvas.getBoundingClientRect();
  return { x: event.clientX - b.left, y: event.clientY - b.top, inspect: event.shiftKey || event.altKey };
}
function finishSelection(p, drag) {
  const list = own(game).filter((e) => {
    if (!e.speed) return false;
    const a = view.screen(e, 0.8);
    return (
      Math.abs(a.x - (p.x + drag.x) / 2) <= Math.abs(p.x - drag.x) / 2 + 6 &&
      Math.abs(a.y - (p.y + drag.y) / 2) <= Math.abs(p.y - drag.y) / 2 + 10
    );
  });
  if (drag.shift) return select([...new Set([...units().filter((e) => !e.team && e.speed), ...list])]);
  if (!list.length) {
    if (!ui.smart) select([]);
    return;
  }
  const combat = list.filter((e) => e.kind !== 'worker');
  select(combat.length ? combat : list);
}

field.addEventListener('pointerdown', (e) => {
  if (!playing() || ui.drag || e.button > 2) return;
  if (ui.panel) {
    ui.panel = null;
    hud(game, ui);
    return;
  }
  e.preventDefault();
  ui.march = null;
  field.setPointerCapture(e.pointerId);
  const p = (ui.pointer = pos(e));
  const secondary = e.button === 2 || (e.ctrlKey && e.button === 0);
  const middle = e.button === 1;
  // A moving target may already have left the pointer on release.
  ui.drag = {
    ...p,
    id: e.pointerId,
    point: view.world(p),
    hit: view.pick(p),
    trade: !ui.mode && !e.shiftKey && !e.altKey ? view.tradeAt(p) : null,
    secondary,
    middle,
    pan: middle,
    shift: e.shiftKey,
    inspect: e.shiftKey || e.altKey,
    threshold: e.pointerType === 'touch' ? 14 : 9,
  };
});
field.addEventListener('pointermove', (e) => {
  if (!playing()) return;
  const p = pos(e),
    d = ui.drag;
  if (d && d.id !== e.pointerId) return;
  if (d) {
    const moved = Math.hypot(p.x - d.x, p.y - d.y) > d.threshold;
    if (!d.pan && moved && d.secondary) d.pan = true;
    if (d.pan && ui.pointer) {
      ui.follow = false;
      view.pan(ui.pointer.x - p.x, ui.pointer.y - p.y);
    } else if (moved && !ui.mode) d.select = true;
  }
  ui.pointer = p;
});
field.addEventListener('pointerup', (e) => {
  const drag = ui?.drag;
  if (!playing() || !drag || drag.id !== e.pointerId) return;
  const p = pos(e);
  ui.drag = null;
  ui.pointer = e.pointerType === 'touch' ? null : p;
  if (drag.pan) return;
  if (drag.select) return finishSelection(p, drag);
  if (p.x < 0 || p.y < 0 || p.x >= field.clientWidth || p.y >= field.clientHeight) return;
  if (ui.mode && !drag.secondary) {
    const aimed = Math.hypot(p.x - drag.x, p.y - drag.y) > drag.threshold;
    const target = aimed ? view.pick(p) : drag.hit;
    if (target && (!game.entities.includes(target) || !known(game, target))) return;
    return act(aimed ? view.world(p) : drag.point, target);
  }
  if (drag.trade && !ui.mode) {
    if (drag.trade.shop) return inventory({ shop: drag.trade.shop });
    return quickItem('pickup', drag.trade.loot.id);
  }
  const hit = drag.hit;
  if (hit && (!game.entities.includes(hit) || !known(game, hit))) return;
  if (drag.shift && !drag.secondary) {
    if (!hit?.speed || hit.team !== 0) return;
    const prev = units().filter((u) => u.team === 0 && u.speed);
    return select(prev.includes(hit) ? prev.filter((u) => u !== hit) : [...prev, hit]);
  }
  act(drag.point, hit, drag.secondary, drag.inspect);
});
field.onpointercancel = () => {
  if (ui) ui.drag = ui.pointer = null;
};
field.onlostpointercapture = (e) => {
  if (ui?.drag?.id === e.pointerId) ui.drag = null;
};
field.onpointerleave = () => {
  if (ui && !ui.drag) ui.pointer = null;
};
field.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (playing()) {
      ui.march = null;
      view.wheel(e.deltaY, pos(e));
    }
  },
  { passive: false },
);
field.ondblclick = (e) => {
  if (!playing() || e.shiftKey || e.altKey || e.ctrlKey || ui.mode) return;
  const hit = view.pick(pos(e));
  if (hit && hit.team === 0 && hit.speed)
    select(
      own(game, hit.kind).filter((u) => {
        const p = view.screen(u);
        return p.x > 0 && p.y > 0 && p.x < field.clientWidth && p.y < field.clientHeight;
      }),
    );
};
$('arena').oncontextmenu = (e) => e.preventDefault();
function mapPoint(e) {
  const p = pos(e, map);
  return { x: clamp((p.x / map.clientWidth) * W, 0, W), z: clamp((p.y / map.clientHeight) * H, 0, H) };
}
map.onpointerdown = (e) => {
  if (!playing()) return;
  e.preventDefault();
  ui.march = null;
  const p = mapPoint(e);
  if (e.button === 2 || e.ctrlKey) return act(p, null, true);
  if (ui.mode) return commit(p);
  ui.follow = false;
  map.setPointerCapture(e.pointerId);
  view.center(p);
};
map.onpointermove = (e) => {
  if (playing() && map.hasPointerCapture(e.pointerId)) view.center(mapPoint(e));
};

$('inspect').addEventListener('pointerdown', (e) => {
  const button = e.target.closest('[data-unit]');
  if (!button || e.button !== 0 || !playing()) return;
  e.preventDefault();
  rosterAction(button.dataset.unit, e.shiftKey);
});
function rosterAction(unit, subtract) {
  const members = units(),
    chosen = members.find((u) => u.id === Number(unit));
  if (!chosen) return;
  if (ui.mode?.action === 'cast') commit(chosen);
  else select(subtract ? members.filter((u) => u !== chosen) : [chosen]);
}
$('arena').addEventListener('click', (e) => {
  if (!playing()) return;
  const button = e.target.closest('button');
  if (!button) return;
  if (button.closest('#spend,#production,#jobs')) {
    button.blur();
    return shopping(button);
  }
  const { quick: key, do: code, unit } = button.dataset;
  if (unit && e.detail > 0) return;
  if (key) quick(key);
  if (code) execute(code, e.shiftKey);
  if (unit) rosterAction(unit, e.shiftKey);
  button.blur();
});

function inventory(options = {}) {
  if (!game || game.winner !== null) return;
  hideTip();
  openInventory(
    game,
    {
      dialog,
      close,
      play: (key) => audio.play(key),
      update: () => hud(game, ui),
      travel(shop) {
        const h = own(game, 'hero')[0];
        if (!h) return;
        close();
        select([h], true);
        issue('move', { x: shop.x, z: shop.z }, shop);
        ui.visit = { shop, h, dest: h.dest };
        ui.march = h;
      },
    },
    options,
  );
}
function quickItem(action, arg) {
  const h = own(game, 'hero')[0];
  if (!h) return announce('Your hero is reviving.', true);
  const err = command(game, [h.id], action, arg);
  hideTip();
  if (err) {
    announce(err, true);
    return;
  }
  if (action === 'pickup' && h.order === 'pickup') {
    beginPlay();
    delete game.playerLane;
    ui.lane = null;
    select([h], true);
    ui.march = h;
  }
  audio.play('pick');
  ui.notice = null;
  hud(game, ui);
}
function pocketAction(slot) {
  const key = game.sides[0].inventory[slot];
  if (items[key]?.active) return quickItem('useItem', slot);
  inventory({ slot });
}
$('packBar').onclick = (e) => {
  if (!playing()) return;
  const pocket = e.target.closest('[data-pocket]');
  if (pocket) return pocketAction(+pocket.dataset.pocket);
  if (e.target.closest('#shopKey')) return inventory({ showShop: true });
  if (e.target.closest('#inventoryKey')) return inventory();
};
$('packBar').oncontextmenu = (e) => {
  e.preventDefault();
  const b = e.target.closest('[data-pocket]');
  if (b && playing()) inventory({ slot: +b.dataset.pocket });
};
$('packBar').onpointerover = (e) => {
  const b = e.target.closest('[data-pocket]');
  if (b && playing()) showTip(b, itemTip(game.sides[0], +b.dataset.pocket));
};
$('packBar').onpointerout = hideTip;
$('orders').onpointerover = (e) => {
  const button = e.target.closest('.cmd');
  if (!button) return;
  showTip(button, button.dataset.tip);
};
function showTip(button, body) {
  const box = button.getBoundingClientRect(),
    tip = $('tooltip');
  tip.innerHTML = body;
  translate(tip);
  tip.hidden = false;
  tip.style.left =
    Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, box.right - tip.offsetWidth)) + 'px';
  tip.style.top = Math.max(5, box.top - tip.offsetHeight - 7) + 'px';
}
$('orders').onpointerout = hideTip;
$('speed').onclick = () => {
  ui.speed = { 1: 1.5, 1.5: 2, 2: 0.5, 0.5: 1 }[ui.speed];
  refresh = 0;
};
function showBeat(autosave = true) {
  if (!game.story?.dialog) return;
  ui.mode = ui.visit = ui.drag = null;
  if (game.story.fate && Object.hasOwn(endings, game.story.fate)) {
    discovered.add(game.story.fate);
    refreshEndings();
  }
  campaignDialog(
    game,
    dialog,
    (index) => {
      const transition = storyChoice(game, index);
      audio.play('pick');
      if (transition) {
        recordMatch(true);
        return start(undefined, { ...transition.carry, matchId: game.matchId });
      }
      if (game.winner !== null) {
        cancelAnimationFrame(anim);
        finish();
        return;
      }
      if (game.story.dialog) return showBeat();
      close();
      beginPlay();
      ui.follow = true;
      refresh = 0;
      save(true);
    },
    lobby,
  );
  if (autosave) save(true);
  else $('checkpoint').textContent = tr('Story saved');
}
function questTravel() {
  const h = own(game, 'hero')[0],
    s = game.story;
  if (!h || !s?.waypoint) return;
  const enemy = s.enemies
    .map((id) => game.entities.find((e) => e.id === id))
    .find((e) => e && known(game, e));
  select([h], true);
  ui.follow = true;
  if (enemy) issue('target', enemy.id, enemy, 'attack');
  else issue('attackMove', { x: s.waypoint.x, z: s.waypoint.z }, s.waypoint);
}
function travelLane(index) {
  const h = own(game, 'hero')[0];
  if (!h || !game.lanes) return;
  beginPlay();
  select([h], true);
  ui.follow = true;
  ui.lane = index;
  game.playerLane = laneRoute(game, index, h);
  ui.ordered = true;
  advanceLane();
}
function advanceLane() {
  const route = game.playerLane;
  if (!route || !game.lanes) return;
  const hero = game.entities.find((e) => e.id === route.hero && e.hp > 0);
  if (!hero) {
    delete game.playerLane;
    ui.lane = null;
    return;
  }
  if (hero.casting || hero.strike || hero.taunt || hero.stun > game.time) return;
  const path = game.lanes.paths[route.index];
  const p = path[route.node];
  const near = Math.hypot(hero.x - p.x, hero.z - p.z) < 2.5;
  if (near && route.node < path.length - 1) route.node++;
  if (route.last === route.node && hero.order !== 'idle') return;
  route.last = route.node;
  const dest = path[route.node];
  command(game, [hero.id], 'attackMove', dest);
  view.mark(dest, 'attackMove', [hero]);
}
$('mission').onclick = (e) => {
  const btn = e.target.closest('[data-travel]');
  if (!btn || !playing()) return;
  btn.blur();
  const id = btn.dataset.travel;
  if (id === 'goal') questTravel();
  else if (id === 'home') defend();
  else travelLane(Number(id));
};
$('tracking').onclick = () => {
  if (!playing()) return;
  ui.follow = !ui.follow;
  ui.march = null;
  if (ui.follow) quick('hero');
  $('tracking').blur();
  refresh = 0;
};
function defend() {
  if (!playing()) return;
  if (game.story) return questTravel();
  const army = game.lanes ? own(game, 'hero') : own(game).filter((e) => e.speed && e.kind !== 'worker');
  if (game.lanes) ui.follow = true;
  view.center(starts[0]);
  if (!army.length) return announce('No army available.', true);
  select(army);
  issue('defend', {}, starts[0], 'move');
  announce(game.lanes ? 'Returning to the fountain.' : 'Returning to defend the keep.');
}
$('defend').onclick = defend;
function sendScout() {
  if (!playing() || !game.survey) return;
  if (game.survey.keep) {
    view.center(starts[1]);
    return;
  }
  const error = command(game, [], 'scout');
  if (error) return announce(error, true);
  const sent = game.survey.guard;
  if (sent && ui.ids.includes(sent)) ui.ids = ui.ids.filter((id) => id !== sent);
  audio.play('pick');
  hud(game, ui);
}
$('surveyKey').onclick = sendScout;
function prepareBuild(key) {
  if (!playing() || !game.preparing) return;
  const before = game.sides[0].growth;
  if (key === 'undo' && game.preparing.before) {
    game.sides[0].growth = game.preparing.before;
    game.preparing = true;
    const hero = own(game, 'hero')[0];
    if (hero) {
      updateStats(game, hero);
      hero.mana = hero.maxMana;
    }
    audio.play('pick');
    hud(game, ui);
    field.focus({ preventScroll: true });
  } else if (key === 'spend' && applyRecommendations(game)) {
    game.preparing = { before };
    const hero = own(game, 'hero')[0];
    if (hero) hero.mana = hero.maxMana;
    audio.play('pick');
    hud(game, ui);
    signal($('growthKey'));
    field.focus({ preventScroll: true });
  }
}
function allocate() {
  if (playing())
    showGrowth(game, { dialog, close, update: () => hud(game, ui), play: (key) => audio.play(key) });
}
function talents() {
  if (playing())
    showMastery(game, { dialog, close, update: () => hud(game, ui), play: (key) => audio.play(key) });
}
$('masterySlot').addEventListener('click', (e) => {
  if (e.target.closest('#growthKey')) return allocate();
  if (e.target.closest('#masteryKey')) return talents();
  const action = e.target.closest('[data-prep]');
  if (action) prepareBuild(action.dataset.prep);
});
function atlas() {
  if (!playing()) return;
  const combatant = (e) =>
    e.team === 0 && !e.companion && e.speed && e.kind !== 'worker' && (!single(game) || e.kind === 'hero');
  const chosen = units().filter(combatant);
  const party = chosen.length ? chosen : game.entities.filter(combatant);
  showAtlas(
    game,
    view.bounds(),
    party,
    dialog,
    close,
    (p, attack) => {
      close();
      if (attack) {
        select(party);
        if (single(game)) ui.follow = true;
        if (game.story && p === game.story.waypoint) return questTravel();
        const key = game.objectives.boss === p ? 'boss' : game.objectives.sites.indexOf(p);
        if (key === -1) issue('attackMove', p, p);
        else issue('objective', key, p, key === 'boss' ? 'attackMove' : 'move');
        ui.march = party[0];
        view.center(party[0]);
      } else {
        ui.march = null;
        ui.follow = false;
        view.center(p);
      }
    },
    (shop) => inventory({ shop }),
  );
}
$('openAtlas').onclick = atlas;
$('warWatch').onclick = (event) => {
  const target = event.target.closest('[data-watch]');
  if (!target || !playing()) return;
  atlas();
  document.querySelector('#atlas [data-objective="' + target.dataset.watch + '"]')?.click();
};
$('pause').onclick = pause;
$('instructions').onclick = how;
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  if ($('honors')) return $('back').click();
  if ($('finale')) {
    if ($('battleReport') && !$('battleReport').hidden) return $('reportToggle').click();
    return lobby();
  }
  if ($('storyBeat')) return lobby();
  if ($('growthPanel') || $('masteryPanel') || $('atlas') || $('outfitter')) return close();
  if ($('back') || $('stay')) {
    if (game) pause();
    else close();
  } else if ($('resume')) close();
});
window.addEventListener('keydown', (e) => {
  if (modal.open) {
    if ($('growthPanel') && e.code === 'KeyP' && !e.repeat && !e.ctrlKey && !e.metaKey) return close();
    if ($('storyBeat')) {
      if (!e.repeat && !e.metaKey && !e.ctrlKey && /^Digit[1-4]$/.test(e.code))
        modal.querySelector('[data-answer="' + (Number(e.code.at(-1)) - 1) + '"]')?.click();
      return;
    }
    if ($('masteryPanel') && e.code === 'KeyL' && !e.repeat && !e.ctrlKey && !e.metaKey) return close();
    if ($('outfitter') && ['KeyI', 'KeyJ'].includes(e.code) && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      return close();
    }
    if ($('atlas') && e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      close();
      return;
    }
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && modal.querySelector('.skills')) {
      const index = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'].indexOf(e.code);
      if (index >= 0) {
        e.preventDefault();
        modal.querySelectorAll('.skills article')[index].click();
      }
    }
    return;
  }
  if (!game) {
    if (e.key === '?') how();
    else if (!$('titlePage').hidden) {
      if (e.key === 'Enter' && !e.repeat && e.target === document.body) {
        $('enterVale').click();
        e.preventDefault();
      }
    } else if (!$('crossroads').hidden) {
      if (e.key === 'Escape') cover();
    } else if (e.key === 'Escape') showModes();
    else showcase.key(e);
    return;
  }
  if (!playing()) return;
  if (ui.pointer) ui.pointer.inspect = e.shiftKey || e.altKey;
  if (e.key === 'Alt') {
    ui.showLife = true;
    return;
  }
  if (e.key === 'Escape' || e.key === 'F10') {
    e.preventDefault();
    if (ui.panel) togglePanel(null);
    else if (ui.mode) cancelAim();
    else pause();
    return;
  }
  if (e.key === '?') {
    how();
    return;
  }
  // Some input methods report a syllable or "Process" instead of a letter.
  const key = /^Key[A-Z]$/.test(e.code) && !/^[a-z]$/i.test(e.key) ? e.code.slice(3) : e.key.toUpperCase();
  if (key.startsWith('ARROW')) {
    e.preventDefault();
    keys.add(e.key);
    return;
  }
  if (e.altKey && !e.repeat && !e.ctrlKey && !e.metaKey && /^Digit[1-6]$/.test(e.code)) {
    e.preventDefault();
    ui.showLife = false;
    return pocketAction(Number(e.code.at(-1)) - 1);
  }
  if (e.repeat || e.metaKey || e.altKey) return;
  if (/^[1-9]$/.test(key)) {
    if (e.ctrlKey) {
      ui.groups[key] = units()
        .filter((u) => !u.team)
        .map((u) => u.id);
      announce('Group ' + key + ' assigned.');
    } else if (ui.groups[key]) {
      const group = selection(game, ui.groups[key]);
      if (group.length) select(group, true);
    }
    return;
  }
  if (e.ctrlKey) return;
  if (key === 'Z' && game.survey) {
    e.preventDefault();
    return sendScout();
  }
  if (key === 'G' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    return atlas();
  }
  if (key === 'I' || key === 'J') {
    e.preventDefault();
    return inventory({ showShop: key === 'J' });
  }
  if (single(game)) {
    if (key === 'F1' || e.code === 'Space') {
      e.preventDefault();
      ui.follow = true;
      return quick('hero');
    }
    if (key === 'F2') {
      e.preventDefault();
      return game.story ? questTravel() : travelLane(1);
    }
    if (['B', 'C', 'H', 'V', 'N', 'Y', 'Z'].includes(key)) return;
  }
  if (key === 'F3') {
    e.preventDefault();
    return defend();
  }
  if (key === 'P') return allocate();
  if (key === 'L') return talents();
  if (key === 'Y') return togglePanel('tech');
  if (key === 'V' || key === 'N') return togglePanel(key === 'V' ? 'build' : 'train');
  const quickKey = { F1: 'hero', F2: 'army', B: 'worker', C: 'barracks', H: 'keep' }[key];
  if (quickKey) {
    e.preventDefault();
    return quick(quickKey);
  }
  if (key === 'Z' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    return select([]);
  }
  if (e.code === 'Space') {
    e.preventDefault();
    view.center(units()[0] || starts[0]);
    return;
  }
  if ((key === 'S' || key === 'D') && units().some((u) => u.speed && !u.team)) {
    e.preventDefault();
    return issue(key === 'D' ? 'hold' : 'stop');
  }
  const btn = [...$('orders').children].find((b) => b.dataset.key === key);
  if (btn) {
    e.preventDefault();
    execute(btn.dataset.do, e.shiftKey);
  }
});
window.onkeyup = (e) => {
  keys.delete(e.key);
  if (ui?.pointer) ui.pointer.inspect = e.shiftKey || e.altKey;
  if (e.key === 'Alt' && ui) ui.showLife = false;
};
window.addEventListener('blur', () => {
  keys.clear();
  if (ui) {
    ui.pointer = ui.drag = null;
    ui.showLife = false;
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing()) pause();
});
function drawSetup() {
  ruleName();
  buttons(
    'race',
    races.map((r) => r.name),
  );
  drawHeroes();
  buttons('difficulty', difficulty);
  $('easeHint').hidden = setup.difficulty !== 0;
  setupPath(
    setup,
    showModes,
    (map) => {
      setup.map = map;
      audio.play('pick');
      highlightMap();
    },
    dialog,
    close,
  );
  function highlightMap() {
    const chosen = setup.mode === 'story' ? 'vale' : setup.map;
    for (const btn of $('mapChoice').children)
      btn.setAttribute('aria-pressed', String(btn.dataset.map === chosen));
    $('placeName').textContent = tr(setup.mode === 'story' ? 'Oath of Ashes' : mapName(chosen));
  }
  highlightMap();
}
const resetText = staticText(document.body);
let changedLanguage = false;
function rememberLanguage() {
  if (database)
    database
      .execute('INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)', ['language', language()])
      .catch(() => {});
  else if (!window.cove) {
    try {
      localStorage.setItem('vale.language', language());
    } catch {}
  }
}
function changeLanguage(event) {
  changedLanguage = true;
  applyLanguage(event.target.value);
  rememberLanguage();
}
function applyLanguage(code) {
  choose(code);
  resetText();
  crossroads(pickMode);
  $('careerKey').querySelector('span').textContent = honorsTitle();
  const intro = tr(lore.prologue);
  $('prologue').textContent =
    language() === 'zh'
      ? intro
          .split('。')
          .filter(Boolean)
          .map((line) => line + '。')
          .join('\n')
      : intro;
  document.title = 'Vale · ' + tr('Oath of Ashes');
  $('languages').innerHTML = picker('language');
  $('language').onchange = changeLanguage;
  $('clickMode').querySelector('span').textContent = tr(smartClicks ? 'Smart click' : 'Classic');
  drawSetup();
  setContinue();
  if (game) {
    hud(game, ui);
    view.frame(game, ui, true);
    if ($('resume')) pause();
  }
}
let preferred = navigator.language;
if (!window.cove) {
  try {
    preferred = localStorage.getItem('vale.language') || preferred;
    setMusic(localStorage.getItem('vale.music') ?? 55, false);
  } catch {}
}
document.querySelectorAll('[data-icon]').forEach((n) => (n.innerHTML = icon(n.dataset.icon)));
$('sound').innerHTML = icon('sound');
$('sound').onclick = toggleSound;
$('enterVale').onclick = () => {
  showModes();
  audio.play('pick');
};
$('home').onclick = cover;
$('returnMatch').onclick = () => start(slotsByMode.get(lastSave));
$('careerKey').onclick = () => honors();
$('story').onclick = () => showStory();
$('heroStory').onclick = () => showStory(true);
$('selectRule').onclick = () =>
  chooseRules(setup, dialog, close, (key) => {
    setup.omen = key;
    ruleName();
    audio.play('pick');
  });
$('music').onclick = () => {
  setMusic(score.volume ? 0 : lastVolume);
  rememberMusic();
};
$('ruleNotice').onanimationend = () => {
  $('ruleNotice').hidden = true;
};
for (let i = 0; i < 38; i++) {
  const dot = document.createElement('i');
  dot.style.cssText =
    'left:' +
    ((i * 47) % 101) +
    '%;top:' +
    ((i * 23) % 99) +
    '%;animation-delay:-' +
    ((i * 31) % 123) / 10 +
    's;animation-duration:' +
    (6 + (i % 8)) +
    's';
  document.querySelector('.cinders').append(dot);
}
$('guide').onclick = how;
$('showTree').onclick = openTree;
$('showForces').onclick = () => openBook(false);
$('spellFinder').onclick = () =>
  openSpellFinder({
    dialog,
    currentHero: setup.hero,
    pick: (hero, slot) => {
      close();
      setup.race = heroPools.findIndex((ids) => ids.includes(hero));
      setup.hero = hero;
      buttons(
        'race',
        races.map((r) => r.name),
      );
      drawHeroes();
      audio.play('pick');
      selectionText(slot, true);
    },
  });
$('showSkills').onclick = () => openBook(true);
$('hammer').innerHTML = champion(7);
applyLanguage(preferred);
$('start').onclick = requestStart;
$('continue').onclick = () => start(snapshot);
$('start').disabled = false;
$('careerKey').disabled = true;
load().finally(() => {
  $('careerKey').disabled = false;
});
