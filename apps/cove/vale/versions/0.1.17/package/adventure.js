import { guideText } from './field-guide.js';
import { laneNames, laneBenefits, laneHints } from './battlefield.js';
import { starts } from './map.js';
import { words as w } from './story-script.js';
import { icon, badge } from './art.js';
import { tr } from './locale.js';
import { mapName, mapDesc } from './map.js';
import { chapters, endings } from './journey.js';
import { heroes } from './engine.js';
export const clock = (t) =>
  [Math.floor(t / 60), Math.floor(t) % 60].map((n) => String(n).padStart(2, '0')).join(':');
const hints = { trial: w.bird, star: w.gate, flags: w.family, harvest: w.seed };
export const discovered = new Set();
export function refreshEndings() {
  const total = discovered.size + ' / ' + Object.keys(endings).length;
  $('memories').textContent = tr('Endings') + ' · ' + total;
  return total;
}
function showEndings(dialog, close) {
  const pages = Object.entries(endings)
    .map(([key, [title, story]], i) => {
      const found = discovered.has(key);
      return (
        '<article data-found="' +
        found +
        '"><h4><b>' +
        (found ? '✦' : '◇') +
        '</b>' +
        (i + 1) +
        ' · ' +
        tr(found ? title : 'Undiscovered') +
        '</h4><p>' +
        tr(found ? story : hints[key]) +
        '</p></article>'
      );
    })
    .join('');
  dialog(
    '<section id="journal"><div class="eyebrow">VALE · ' +
      refreshEndings() +
      '</div><h3>Endings</h3><p>Your choices at the bridge, the quarry and the nest change how the story ends.</p>' +
      pages +
      '<button class="trim" id="back">Back</button></section>',
  );
  $('back').onclick = close;
}

const $ = (id) => document.getElementById(id);
export const maps = ['reach', 'vale', 'frost', 'cinder'];
const totals = { vale: 6, reach: 24, frost: 16, cinder: 18 };
export const paths = {
  classic: [
    'Classic skirmish',
    'Command an army',
    'Build your base, research new troops and destroy the rival keep.',
    'home',
  ],
  lanes: [
    'Three fronts',
    'Hero only · 1v1 / 3v3',
    'Troops march on their own. Fight on three lanes and destroy the enemy fountain.',
    'attack',
  ],
  story: ['Story adventure', 'Three chapters', w.quest, 'book'],
};
const numbers = ['I', 'II', 'III'];
export const single = (g) => g?.mode === 'story' || g?.mode === 'lanes';
export function crossroads(pick) {
  $('paths').innerHTML = Object.entries(paths)
    .map(
      ([mode, [name, tag, desc, glyph]]) =>
        `<button data-path="${mode}"><span class="poster"></span><span class="pathWords"><i>${icon(glyph)}</i><strong>${tr(name)}</strong><span>${tr(desc)}</span><b>${tr(tag)}<em>›</em></b></span></button>`,
    )
    .join('');
  for (const btn of $('paths').children) btn.onclick = () => pick(btn.dataset.path);
}

function drawLineup(setup) {
  const lineup = $('lineup');
  lineup.hidden = setup.mode !== 'lanes';
  setup.brawl ??= false;
  if (lineup.hidden) return;
  lineup.setAttribute('role', 'group');
  lineup.setAttribute('aria-label', tr(paths.lanes[1]));
  lineup.innerHTML = [
    ['1v1', 'Duel', 'Solo · Start at level 1'],
    ['3v3', 'Hero brawl', 'You + 2 AI allies · Start at level 6'],
  ]
    .map(
      ([size, name, hint]) =>
        `<button data-brawl="${size === '3v3'}"><b>${size}</b>${tr(name)}<small>${tr(hint)}</small></button>`,
    )
    .join('');
  function select(brawl) {
    setup.brawl = brawl;
    for (const option of lineup.children)
      option.setAttribute('aria-pressed', option.dataset.brawl === String(brawl));
    $('matchType').textContent = tr(paths.lanes[0]) + (brawl ? ' · 3v3' : ' · 1v1');
  }
  for (const option of lineup.children)
    option.onclick = () => select(option.dataset.brawl === 'true');
  select(setup.brawl);
}

export function setupPath(setup, choose, changeMap, dialog, close) {
  const campaign = setup.mode === 'story',
    solo = single(setup);
  const route = campaign ? chapters.map((ch) => ch.map) : solo ? maps : [...maps, 'wilds'];
  const info = (id) => (id === 'wilds' ? 'Random map' : totals[id] + ' camps');
  $('setup').dataset.mode = setup.mode;
  $('switchMode').innerHTML = '‹ &nbsp;' + tr(paths[setup.mode][0]) + ' &nbsp;·&nbsp; ' + tr('Change mode');
  $('switchMode').onclick = choose;
  $('showTree').hidden = solo;
  $('showForces').hidden = solo;
  $('matchType').textContent = tr(paths[setup.mode][0]);
  drawLineup(setup);
  $('start').innerHTML =
    icon(campaign ? 'book' : 'attack') + tr(campaign ? 'Start adventure' : 'Start battle');
  $('challenge').textContent = tr(solo ? 'Difficulty' : 'Computer difficulty');
  $('easeHint').textContent = tr(solo ? 'Quick revival' : 'Double hero XP · First wave after 4 min');
  $('selectRule').hidden = campaign;
  $('memories').hidden = !campaign;
  refreshEndings();
  $('memories').onclick = () => showEndings(dialog, close);
  $('aboutMap').textContent = tr(campaign ? 'Story route' : 'Battlefield');
  const choices = $('mapChoice');
  choices.innerHTML = route
    .map(
      (id, i) =>
        `<button data-map="${id}" title="${tr(campaign ? chapters[i].title : mapDesc(id))}">${campaign ? '<small>' + numbers[i] + '</small>' : ''}<span>${tr(mapName(id))}</span>${campaign ? '' : '<small>' + tr(info(id)) + '</small>'}</button>`,
    )
    .join('');
  function gallery(focus) {
    dialog(`<section id="lands"><header><h3>${campaign ? 'Story route' : 'Select a battlefield'}</h3><button id="back" aria-label="Close">×</button></header>
      ${campaign ? '<p>Travel with your hero. Your gear, talents and choices carry over.</p>' : ''}
      <div class="landGrid ${campaign ? 'route' : ''}">${route.map((id, i) => `<${campaign ? 'article' : 'button'} data-land="${id}" ${campaign ? '' : 'aria-pressed="' + (setup.map === id) + '"'}><div class="landArt"></div><strong>${campaign ? numbers[i] + ' · ' : ''}${mapName(id)}</strong><small>${campaign ? chapters[i].title : info(id)}</small><p>${campaign ? chapters[i].desc : mapDesc(id)}</p></${campaign ? 'article' : 'button'}>`).join('')}</div></section>`);
    $('back').onclick = close;
    for (const btn of $('lands').querySelectorAll('button[data-land]'))
      btn.onclick = () => {
        changeMap(btn.dataset.land);
        close();
      };
    if (focus)
      $('lands')
        .querySelector('[data-land="' + focus + '"]')
        ?.scrollIntoView({ block: 'nearest' });
  }
  $('aboutMap').onclick = () => gallery();
  for (const btn of choices.children)
    btn.onclick = () => (campaign ? gallery(btn.dataset.map) : changeMap(btn.dataset.map));
}
export function updateMission(g, ui) {
  if (!single(g)) return;
  const mission = $('mission'),
    hero = g.entities.find((u) => u.team === 0 && u.kind === 'hero' && !u.companion);
  const off = hero ? '' : 'disabled';
  const tracker = $('tracking');
  tracker.setAttribute('aria-pressed', String(ui.follow));
  tracker.title = tr(ui.follow ? 'Free camera' : 'Follow hero') + ' · Space';
  const data = g.story;
  const radio = $('fieldTalk');
  const line = data?.radio;
  radio.hidden = !line || line.until <= g.time || !!data.dialog;
  if (!radio.hidden && radio.dataset.line !== tr(line.text)) {
    radio.dataset.line = tr(line.text);
    radio.innerHTML =
      face(line.speaker) +
      '<div><b>' +
      tr(w[line.speaker]) +
      '</b><span>' +
      tr(line.text) +
      '</span></div>';
  }
  let body;
  if (data) {
    const cart = data.cart && g.entities.find((e) => e.id === data.cart);
    const d =
      hero && data.waypoint
        ? Math.round(Math.hypot(hero.x - data.waypoint.x, hero.z - data.waypoint.z))
        : null;
    const waiting =
      cart &&
      d != null &&
      d < 3 &&
      Math.hypot(cart.x - data.waypoint.x, cart.z - data.waypoint.z) > 3.8 &&
      !data.enemies.length;
    const repair = data.repair;
    body = `<button data-travel="goal" ${off}><small>${numbers[data.chapter]} &nbsp; ${tr(data.title)}</small><strong>${tr(data.goal)}</strong>
      <span>${tr(waiting ? 'Waiting for the cart' : data.hint || '')}</span>
      ${cart ? '<label>' + tr('Grain cart') + ' ' + Math.ceil((100 * cart.hp) / cart.maxHp) + '%</label><progress max="' + cart.maxHp + '" value="' + cart.hp + '"></progress>' : ''}
      ${data.stage === 'boss' && data.chains ? '<label>' + tr(w.count) + ' ' + (3 - data.enemies.length) + ' / 3</label><progress max="3" value="' + (3 - data.enemies.length) + '"></progress>' : ''}
      ${repair ? '<label>' + tr('Repairing') + ' ' + Math.floor(repair.time * 25) + '%</label><progress max="4" value="' + repair.time + '"></progress>' : ''}
      <b><kbd>F2</kbd>${tr('Go to objective')}${d != null ? ' · ' + d + ' m' : ''}<em>›</em></b></button>`;
  } else {
    const s = g.lanes;
    const healing =
      hero &&
      Math.hypot(hero.x - starts[0].x, hero.z - starts[0].z) <= 8 &&
      (hero.hitTime == null || g.time - hero.hitTime > 3) &&
      (hero.hp < hero.maxHp || hero.mana < hero.maxMana);
    const score = s.brawl
      ? `<div class="brawlScore"><b>3v3</b>${tr('Hero kills')}<strong>${s.stats[0].heroKills}</strong>–<strong>${s.stats[1].heroKills}</strong></div>`
      : '';
    body = `<div class="waveReadout">${score}<b>${s.wave ? tr('Wave') + ' ' + s.wave : tr('Ready')}</b><span>${tr('Next wave')} <strong>${clock(Math.ceil(Math.max(0, s.next - g.time)))}</strong></span></div>
    <div class="laneActions">${laneNames
      .map((label, i) => {
        const tower = (team) =>
          g.entities.find((e) => e.team === team && e.lane === i && e.kind === 'tower' && e.hp > 0);
        const ours = tower(0),
          theirs = tower(1);
        const alert = ours && g.time - ours.hitTime < 4;
        const percent = (t) => (t ? Math.ceil((t.hp * 100) / t.maxHp) : 0);
        const title = alert
          ? tr('Our tower is under attack!')
          : tr('Our tower') +
            ' ' +
            percent(ours) +
            '% · ' +
            tr('Rival tower') +
            ' ' +
            percent(theirs) +
            '%';
        return `<button data-travel="${i}" title="${title} · ${tr(laneHints[i])}" class="${alert ? 'underFire' : ''}" ${off} aria-pressed="${ui.lane === i}"><span>${tr(label)}</span><em>${tr(laneBenefits[i])}</em><small><i class="ours ${ours ? '' : 'fallen'}"></i><b style="--hp:${percent(ours)}%"></b><b class="red" style="--hp:${percent(theirs)}%"></b><i class="theirs ${theirs ? '' : 'fallen'}"></i></small></button>`;
      })
      .join('')}</div>
    <div class="laneGoal">${g.preparing ? guideText('start') : tr(s.towers[1] === 3 ? 'Destroy a tower to break the fountain shield.' : 'Push with your troops to destroy their fountain!')}</div><button data-travel="home" ${off}>${icon('home')}${tr(healing ? 'Regenerating' : 'Back to fountain')}<kbd>F3</kbd></button>`;
  }
  if (
    mission.dataset.last !== body &&
    !mission.querySelector(':active') &&
    !mission.contains(document.activeElement)
  ) {
    mission.innerHTML = body;
    mission.dataset.last = body;
  }
}
const face = (key) => '<i class="speaker" data-cast="' + key + '"></i>';
export function campaignDialog(g, dialog, choose, leave) {
  const s = g.story,
    d = s.dialog;
  dialog(`<div id="storyBeat" data-land="${g.map}"><div class="landArt"></div><div class="passage">
    <div class="eyebrow">${numbers[s.chapter]} · ${s.title}</div><h3>${d.title}</h3>
    <div class="speech">${face(d.speaker)}<div><strong>${w[d.speaker]}</strong><p>${d.text}</p></div></div>
    <div class="checkpointRow"><button id="storyExit">‹ <span>Return to setup</span></button><small id="checkpoint"></small></div><div class="answers">${d.choices.map((answer, i) => `<button class="trim" data-answer="${i}"><kbd>${i + 1}</kbd><span>${answer}${d.tips?.[i] ? '<small>' + d.tips[i] + '</small>' : ''}</span><b>›</b></button>`).join('')}</div></div></div>`);
  $('storyExit').onclick = leave;
  for (const btn of $('storyBeat').querySelectorAll('[data-answer]'))
    btn.onclick = () => choose(+btn.dataset.answer);
  $('storyBeat').querySelector('[data-answer]').focus({ preventScroll: true });
  $('storyBeat').closest('dialog').scrollTop = 0;
}

export function soloGuide(g) {
  const lanes = g.mode === 'lanes';
  const intro = lanes
    ? [
        'Your soldiers march and fight on their own. Choose a lane or click the ground to lead your hero.',
        'Destroy a tower to break the fountain shield.',
        'Fight beside troops to deal full damage to buildings. F3 returns you to your fountain. Recover inside its circle after 3s without taking damage.',
        ...laneHints,
      ]
    : [
        'Follow the golden mark. Press F2 to travel to your objective. Make choices to shape the ending.',
        'Travel with your hero. Your gear, talents and choices carry over.',
        'Story saves automatically at milestones.',
      ];
  return (
    '<header class="guide-heading"><div class="eyebrow">Field guide</div><h3 id="guideTitle">' +
    paths[g.mode][0] +
    '</h3></header><div class="guide-body" tabindex="0">' +
    [
      ...intro,
      'Press P to allocate attributes and upgrade skills.',
      'Click to move or attack. Space follows your hero. Drag with the right mouse button to look around.',
      'Unlock new skills as you level up. Choose talents with L, combine items with I and find shops with J.',
      'Press G to inspect the map and send your hero to a destination.',
    ]
      .map((t) => '<p>' + t + '</p>')
      .join('') +
    '</div><button class="trim" id="back">Back</button>'
  );
}

export function soloEnd(g) {
  const us = g.sides[0];
  return `<div class="lastPage"><div class="farewell">${badge('hero', us.hero, us.race)}<div><div class="eyebrow">${paths[g.mode][0]} · ${mapName(g.map)}</div><h3>${g.story ? 'Story complete' : g.winner === 0 ? 'Victory' : 'Defeat'}</h3><span>${heroes[us.hero].name} · ${clock(g.time + (g.story?.elapsed || 0))}</span></div></div>
    <p>${g.story ? tr(g.story.ending) + ' · ' + tr('Endings') + ' ' + refreshEndings() : g.winner === 0 ? 'The enemy fountain has fallen.' : 'Your fountain has fallen.'}</p></div>
    ${g.lanes ? '<p>' + tr('Wave') + ' ' + g.lanes.wave + ' · ' + tr('Towers') + ' ' + g.lanes.stats[0].towers + ' · ' + us.kills + ' kills</p>' : ''}`;
}

// Move the hero over the actual route. A direct line could send a top push over the middle bridge.
export function laneRoute(g, lane, h) {
  const path = g.lanes.paths[lane];
  const nearest = path.reduce(
    (best, p, i) =>
      Math.hypot(h.x - p.x, h.z - p.z) < Math.hypot(h.x - path[best].x, h.z - path[best].z) ? i : best,
    0,
  );
  const start = Math.min(path.length - 1, Math.max(1, nearest));
  return { index: lane, hero: h.id, node: start };
}
