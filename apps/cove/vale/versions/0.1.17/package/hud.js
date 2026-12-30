import { preparation, coaching, guideText } from './field-guide.js';
import { progress } from './scouting.js';
import { growth, rankedSpell } from './growth.js';
import { updateMission, single, clock } from './adventure.js';
import { captureGuide, omens } from './omens.js';
import { standardPath, drakePath, postTint } from './radar.js';
import { masteryCooldown } from './mastery.js';
import { masteryButton } from './mastery-panel.js';
import { comboFor } from './combos.js';
import { summonTypes } from './wild.js';
import { modeOf, modeText } from './cast-types.js';
import { packBar } from './inventory.js';
import { mapName } from './map.js';
import { translate, tr, language } from './locale.js';
import { showEconomy, requirement } from './economy.js';
import { tierLabel, seat } from './tech-panel.js';
import { badge, spellArt } from './art.js';
import { levelCap, heroes, races, spells, defs, definition, eliteKinds, trees } from './engine.js';

export const $ = (id) => document.getElementById(id);
export { clock };
export const own = (g, kind) =>
  g.entities.filter((e) => e.team === 0 && !e.companion && (!kind || e.kind === kind));
export const selection = (g, ids) =>
  g.entities.filter((e) => ids.includes(e.id)).sort((a, b) => (b.kind === 'hero') - (a.kind === 'hero'));
export const difficulty = ['Easy', 'Normal', 'Hard'];

function strategicHud(g) {
  const { sites, boss, boon } = g.objectives;
  const watch = (key, tint, title, path, info = '') =>
    `<button data-watch="${key}" style="color:${tint}" title="${title}" aria-label="${title}"><svg viewBox="-3.2 -3.2 6.4 6.4" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>${info}</button>`;
  const posts = sites
    .map((s, i) =>
      watch(
        i,
        postTint(s),
        tr(i ? 'Eastwatch' : 'Westwatch') +
          ' · ' +
          tr(s.contested ? 'Contested' : (['Under your control', 'Rival control'][s.owner] ?? 'Unclaimed')),
        standardPath,
      ),
    )
    .join('');
  const buff = boon.findIndex((t) => t > g.time);
  const active = boss.id != null && g.entities.find((e) => e.id === boss.id);
  const time = active
    ? Math.ceil((100 * active.hp) / active.maxHp) + '%'
    : clock(Math.max(0, Math.ceil((buff === -1 ? boss.at : boon[buff]) - g.time)));
  const tip = active
    ? 'Fight Ashwing'
    : buff === -1
      ? 'Awakens in'
      : buff
        ? 'Enemy blessing'
        : 'Your blessing';
  return (
    posts +
    watch(
      'boss',
      buff === 0 ? '#6dffed' : buff === 1 ? '#ff8777' : active ? '#ffaf59' : '#f3d698',
      tr('Ashwing') + ' · ' + tr(tip) + ' ' + time,
      drakePath,
      (buff !== -1 ? '✦ ' : '') + time,
    )
  );
}

export function describe(g, e) {
  const side = g.sides[e.team];
  if (e.summon) return summonTypes[e.summon];
  if (e.kind === 'keep') return definition(side.race, seat(side)).name;
  return e.kind === 'hero'
    ? heroes[e.champion ?? g.sides[e.team].hero].name
    : definition(g.sides[e.team]?.race, e.kind).name;
}
function bar(n, max, unit = '', type = '') {
  return (
    '<div class="bar ' +
    type +
    '"><span style="width:' +
    Math.min(100, Math.max(0, (n / max) * 100)) +
    '%"></span><b>' +
    Math.ceil(n) +
    ' / ' +
    max +
    ' ' +
    unit +
    '</b></div>'
  );
}
function update(id, html) {
  const node = $(id);
  if (node.dataset.last === html && node.lang === language()) return;
  // A cooldown or resource tick must not replace a button under a held pointer.
  if (
    (id === 'quick' || id === 'orders' || id === 'packBar' || id === 'inspect') &&
    node.querySelector('button:active')
  )
    return;
  const scroll = node.querySelector('.roster')?.scrollTop;
  node.innerHTML = html;
  node.lang = language();
  translate(node);
  node.dataset.last = html;
  if (scroll) node.querySelector('.roster')?.scrollTo(0, scroll);
}
const orders = {
  move: ['M', 'Move', 'Go to a point without engaging on the way.'],
  attackMove: ['A', 'Attack move', 'March to a point, fighting enemies along the way.'],
  hold: ['D', 'Hold', 'Defend this position without pursuit.'],
  stop: ['S', 'Stop', 'Cancel the current order.'],
  rally: ['F', 'Rally', 'Send new units to this point.'],
};
const buildingKeys = { house: 'Q', barracks: 'W', tower: 'E', forge: 'R', outpost: 'T' };
const unitKeys = {
  guard: 'Q',
  archer: 'W',
  siege: 'E',
  warden: 'R',
  thorn: 'R',
  reaver: 'R',
  frostguard: 'R',
  wraith: 'R',
  worker: 'Q',
  upgrade: 'Q',
};
const quickKeys = { hero: 'F1', army: 'F2', worker: 'B', barracks: 'C', keep: 'H' };
const quickLabels = { hero: 'Hero', army: 'Army', worker: 'Worker', barracks: 'Barracks', keep: 'Keep' };
function tip(name, desc, cost = '') {
  return '<strong>' + name + '</strong>' + desc + (cost ? '<small>' + cost + '</small>' : '');
}
export function availableWorker(g, target) {
  const candidates = own(g, 'worker').filter(
    (u) => u.order === 'idle' || (u.order === 'gather' && u.target !== target.id),
  );
  const cost = (e) => (e.order === 'idle' ? 0 : 200) + Math.hypot(e.x - target.x, e.z - target.z);
  return candidates.sort((a, b) => cost(a) - cost(b))[0];
}

const spellKeys = 'QWERT';
function readiness(g, hero, spell, slot) {
  const recall = spell.effect === 'veil' && hero.anchor?.until > g.time && hero.anchor.ready <= g.time;
  const cd = Math.ceil(hero.cooldowns[slot] ?? 0);
  let locked = '';
  if (hero.level < spell.level) locked = 'Lv ' + spell.level;
  else if (hero.stun > g.time) locked = 'Stunned';
  else if (hero.silenced > g.time) locked = 'Silence';
  else if (!recall && cd) locked = cd + 's';
  else if (!recall && hero.mana < spell.mana) locked = 'Mana';
  return { recall, locked };
}
function comboGuide(g, hero, id) {
  const combo = comboFor(id);
  if (!combo) return '';
  const next = hero.combo?.until > g.time ? hero.combo.index : 0;
  let mana = 0;
  const steps = [...combo.keys].map((key, i) => {
    const slot = spellKeys.indexOf(key);
    const spell = rankedSpell(g.sides[hero.team], hero.level, slot, spells[id][slot]);
    // W can be a free return only while its anchor exists, or when the
    // opening W is still ahead of us in the suggested sequence.
    const first = combo.keys.indexOf(key);
    const free = spell.effect === 'veil' && (hero.anchor?.until > g.time || (first >= next && first < i));
    if (i >= next && !free) mana += spell.mana;
    const { locked } = readiness(g, hero, spell, slot);
    const reason = i < next || (free && i > next) ? '' : locked;
    const label = [free ? 'Shadow return' : spell.name, reason].filter(Boolean).join(' · ');
    const state = i < next ? 'done' : reason ? 'waiting' : '';
    return `<button data-step="${slot}" class="${state}" aria-label="${label}" title="${label}"${i === next ? ' aria-current="step"' : ''}>${key}</button>`;
  });
  return `<div class="combo-guide" role="group" aria-label="Combo">
    <strong>Combo</strong>
    ${steps.join('<i aria-hidden="true"></i>')}
    <b class="${hero.mana < mana ? 'short' : ''}">${next === combo.keys.length ? '✓' : mana + ' mana'}</b>
    <span class="combo-hint"><strong>${combo.role}</strong>${combo.hint}</span>
  </div>`;
}
// Reuse the command bar's targeting, Shift modifiers and validation for every shortcut.
function useStep(event) {
  const step = event.target.closest('[data-step]');
  if (!step) return;
  const button = $('orders').querySelector('[data-do="cast:' + step.dataset.step + '"]');
  button?.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: event.shiftKey }));
}

function controls(g, units, mode) {
  const first = units[0],
    s = g.sides[0],
    buttons = [];
  const nextKey =
    first?.kind === 'hero' && first.team === 0 && first.combo?.until > g.time
      ? comboFor(s.hero).keys[first.combo.index]
      : null;
  const add = (code, key, body, desc, footer = '', symbol = '', dim = false) => {
    const isActive = mode?.code === code;
    buttons.push(
      '<button data-do="' +
        code +
        '" class="cmd ' +
        (dim ? 'dim ' : '') +
        (key === nextKey ? 'next-cast ' : '') +
        (isActive ? 'active' : '') +
        '" data-key="' +
        key +
        '" aria-label="' +
        desc +
        '" data-tip="' +
        tip(desc, footer, symbol) +
        '">' +
        body +
        '<kbd>' +
        key +
        '</kbd></button>',
    );
  };
  function standard(code) {
    const [key, name, desc] = orders[code];
    add(
      code,
      key,
      badge(code) + '<span class="tag">' + (code === 'attackMove' ? 'Attack' : name) + '</span>',
      name,
      desc,
    );
  }
  function produce(kind) {
    const d = definition(s.race, kind),
      isBuild = d.building;
    const code = isBuild ? 'build:' : d.research ? 'research:' : kind === 'upgrade' ? 'upgrade:' : 'train:';
    const cost = [
      d.gold + ' gold',
      d.wood ? d.wood + ' timber' : '',
      d.supply ? d.supply + ' supply' : '',
      d.time + 's',
    ]
      .filter(Boolean)
      .join(' · ');
    const elite = eliteKinds.includes(kind);
    const needsForge = elite && !own(g, 'forge').some((b) => b.progress === 1);
    const blocked = d.race == null ? '' : requirement(g, own(g), kind);
    const poor = blocked || needsForge || s.gold < d.gold || s.wood < d.wood || s.used + d.supply > s.cap;
    const tag =
      d.race != null
        ? '<span class="tag">' + (d.age ? tierLabel(d.age) : d.research ? 'Research' : 'Train') + '</span>'
        : isBuild || kind === 'upgrade' || kind === 'siege' || elite
          ? '<span class="tag">' +
            ({ upgrade: 'Arms', siege: 'Siege', tower: 'Tower' }[kind] || defs[kind].name) +
            '</span>'
          : '';
    add(
      code + kind,
      buildingKeys[kind] || unitKeys[kind] || (d.research ? 'W' : 'Q'),
      badge(kind, s.hero, s.race) + tag,
      d.name,
      blocked ? blocked + ' · ' + d.desc : d.desc,
      cost,
      poor,
    );
  }
  if (first?.kind === 'wood' || first?.kind === 'mine') {
    const worker = availableWorker(g, first);
    const resource = first.kind === 'wood' ? 'timber' : 'gold';
    const name = worker?.order === 'gather' ? 'Reassign worker' : 'Send worker';
    add(
      'sendWorker',
      'G',
      badge('worker', s.hero, s.race) + '<span class="tag">Gather</span>',
      name,
      worker ? name + ' to collect ' + resource + '.' : 'Train a worker or free one from another task.',
      '',
      !worker,
    );
  }
  if (first?.team === 0) {
    if (first.kind === 'hero') {
      const ranks = growth(s, first.level).skills;
      spells[s.hero].forEach((base, i) => {
        const spell = rankedSpell(s, first.level, i, base);
        const { recall, locked } = readiness(g, first, spell, i);
        const charged = spell.effect === 'cleave' && first.cleaveReady > g.time;
        const active = i === 4 && first.legendUntil > g.time;
        const overlay = active
          ? '<span class="tag empowered legend-time">' + Math.ceil(first.legendUntil - g.time) + 's</span>'
          : recall || charged
            ? '<span class="tag empowered">' + (recall ? 'Return' : 'Double hit') + '</span>'
            : locked
              ? '<span class="shade">' + locked + '</span>'
              : '';
        add(
          'cast:' + i,
          spellKeys[i],
          spellArt(s.hero, i) +
            (ranks[i] > 1 ? '<small class="skillRank">' + ranks[i] + '</small>' : '') +
            overlay +
            (!overlay
              ? '<span class="cast-style" data-method="' + modeOf(spell) + '">' + modeText(spell) + '</span>'
              : ''),
          recall ? 'Shadow return' : spell.name,
          recall ? 'Press W to return to your shadow for free.' : spell.desc,
          recall
            ? Math.ceil(first.anchor.until - g.time) + 's'
            : 'Level ' +
                spell.level +
                ' · ' +
                spell.mana +
                ' mana · ' +
                masteryCooldown(first, i, spell.cd) +
                's' +
                ' · ' +
                modeText(spell) +
                (['lock', 'summon'].includes(modeOf(spell)) ? ' · Shift to aim' : ''),
          !!locked && !active,
        );
      });
    }
    if (units.every((e) => e.kind === 'worker')) Object.keys(buildingKeys).forEach(produce);
    if (first.speed) {
      const commands =
        buttons.length === 5 && first.kind !== 'hero'
          ? ['attackMove', 'move', 'stop']
          : ['attackMove', 'move', 'hold', 'stop'];
      for (const code of commands) standard(code);
    }
    if (first.progress === 1) {
      const tree = trees[s.race];
      if (first.kind === 'keep') {
        produce('worker');
        const next = tree.ages[(s.tier ?? 1) - 1];
        if (next) produce(next);
      }
      const stage = tree.buildings.indexOf(first.kind);
      if (stage >= 0) {
        produce(tree.units[stage]);
        produce(tree.studies[stage]);
      }
      if (first.kind === 'barracks') ['guard', 'archer', 'siege', eliteKinds[s.race]].forEach(produce);
      if (first.kind === 'forge') produce('upgrade');
      if (stage >= 0 || ['keep', 'barracks'].includes(first.kind)) standard('rally');
    }
  }
  if (!buttons.length)
    return (
      '<div class="aside">' +
      (first
        ? first.progress < 1
          ? 'Send workers to this building to finish construction.'
          : definition(g.sides[first.team]?.race, first.kind).desc
        : single(g)
          ? 'Your hero revives automatically.'
          : 'Click a unit or drag a box to select a squad.') +
      '</div>'
    );
  return buttons.join('');
}
function portraitOf(e, s) {
  if (e.expiresAt && s) {
    const book = spells[s.hero],
      summoning = {
        colossus: 'caldera',
        shade: 'veil',
        spider: 'brood',
        wolf: 'wolfpack',
        skeleton: 'raise',
        sapling: 'saplings',
        seraph: 'seraph',
      };
    const i = book.findIndex((a) => a.effect === summoning[e.summon]);
    if (i >= 0) return spellArt(s.hero, i);
  }
  return badge(e.kind === 'keep' ? seat(s) : e.kind, e.champion ?? s?.hero, e.loadout?.race ?? s?.race);
}
function details(g, units, smart) {
  const e = units[0];
  if (!e && single(g)) {
    const side = g.sides[0];
    const label = side.respawn
      ? tr('Hero returning in ' + Math.ceil(side.respawn) + 's.')
      : tr(heroes[side.hero].name);
    const hint = g.lanes
      ? g.lanes.towers[1] === 3
        ? 'Destroy a tower to break the fountain shield.'
        : 'Push with your troops to destroy their fountain!'
      : g.story.goal;
    return '<div id="details"><h3>' + label + '</h3><p>' + tr(hint || mapName(g.map)) + '</p></div>';
  }
  if (!e)
    return (
      '<div id="details"><h3>' +
      mapName(g.map) +
      '</h3><p>' +
      (g.survey ? 'Find and destroy the enemy keep.' : 'Destroy the red keep in the northeast.') +
      '</p></div>'
    );
  const hero = e.kind === 'hero',
    s = g.sides[e.team],
    d = definition(s?.race, e.kind),
    resource = ['wood', 'mine'].includes(e.kind);
  const level = hero
    ? 'Level ' + e.level
    : e.kind === 'keep'
      ? tierLabel(s.tier ?? 1)
      : e.kind === 'forge'
        ? 'Rank ' + s.upgrade
        : '';
  let html =
    '<div class="avatar">' +
    portraitOf(e, s) +
    '</div><div id="details"><h3>' +
    describe(g, e) +
    '<small>' +
    level +
    '</small></h3>';
  html += bar(e.hp, e.maxHp, resource ? 'left' : 'HP');
  if (hero)
    html +=
      bar(e.mana, e.maxMana, 'MP', 'mana') + (e.level < levelCap ? bar(e.xp, e.nextXp, 'XP', 'xp') : '');
  if (hero && e.team === 0) html += comboGuide(g, e, s.hero);
  if (units.length > 1) {
    const portraits = units.map((u) => {
      const hp = Math.max(0, Math.ceil((100 * u.hp) / u.maxHp));
      const label = describe(g, u) + ' · ' + Math.ceil(u.hp) + ' / ' + u.maxHp;
      return (
        '<button class="groupBtn" data-unit="' +
        u.id +
        '" aria-label="' +
        label +
        '" title="' +
        label +
        '">' +
        portraitOf(u, s) +
        '<i class="pips" style="--life:' +
        hp +
        '%;--tone:' +
        (hp < 30 ? '#ec664c' : hp < 60 ? '#fac257' : '#82cf45') +
        '"></i></button>'
      );
    });
    html += '<div class="roster">' + portraits.join('') + '</div>';
  } else if (e.progress < 1 || (e.queue.length && e.team === 0)) {
    const q = e.queue[0];
    html += bar(100 * (q?.progress ?? e.progress), 100, '%', 'xp');
    html +=
      '<p>' +
      (q
        ? (definition(s.race, q.kind).research ? 'Researching · ' : 'Training · ') +
          e.queue.map((a) => definition(s.race, a.kind).name).join(', ')
        : 'Under construction') +
      '</p>';
  } else {
    let sub = '';
    if (e.expiresAt) sub = 'Summon · ' + Math.ceil(e.expiresAt - g.time) + 's · Attack ' + e.damage;
    else if (e.formUntil > g.time)
      sub = 'Transform · ' + Math.ceil(e.formUntil - g.time) + 's · Attack ' + e.damage;
    else if (d.race != null) sub = d.desc;
    else if (eliteKinds.includes(e.kind)) sub = d.desc.replace('Requires a forge. ', '');
    else if (e.kind === 'worker')
      sub =
        e.order === 'gather'
          ? e.source === 'mine'
            ? 'Mining gold'
            : 'Gathering timber'
          : (smart ? 'Click' : 'Right-click') + ' a mine, grove or damaged structure.';
    else if (resource) sub = 'Gather · Send an idle worker first, or reassign a nearby gatherer.';
    else if (e.damage)
      sub =
        'Attack ' +
        e.damage +
        ' · Range ' +
        Number(e.range.toFixed(1)) +
        (hero ? ' · Relics ' + s.relics.length : d.note ? ' · ' + d.note : '');
    else if (e.kind === 'barracks')
      sub =
        definition(s.race, 'forge').name +
        ' · Unlocks · ' +
        definition(s.race, eliteKinds[s.race]).name +
        '. Right-click to set a rally point.';
    else if (!resource) sub = d.desc;
    if (sub) html += '<p>' + sub + '</p>';
  }
  return html + '</div>';
}
export function hud(g, ui) {
  const us = g.sides[0],
    units = selection(g, ui.ids),
    lead = units[0];
  $('surveyKey').hidden = !g.survey || !!ui.panel;
  if (g.survey) {
    const title = g.survey.keep ? 'Locate keep' : g.survey.guard ? 'Recall scout' : 'Send scout';
    $('surveyKey').title = tr(
      'Send one soldier to search the east bank while you build. The scout returns when wounded or after finding the enemy.',
    );
    update(
      'surveyKey',
      '<em>' + tr('Explored') + ' ' + progress(g) + '%</em><strong>' + tr(title) + '</strong> <kbd>Z</kbd>',
    );
  }
  update('gold', String(us.gold));
  update('wood', String(us.wood));
  update('supply', us.used + ' / ' + us.cap);
  update('time', clock(g.time));
  update('speed', ui.speed + '×');
  const quick = Object.entries(quickKeys)
    .filter(([key]) => !single(g) || key === 'hero')
    .map(([key, hot]) => {
      const army = key === 'army',
        list = army ? own(g).filter((e) => e.speed && e.kind !== 'worker') : own(g, key);
      const face = key === 'keep' ? seat(us) : key;
      const name =
        key === 'army' ? '' : key === 'hero' ? heroes[us.hero].name : definition(us.race, face).name;
      const title = [quickLabels[key], name, key === 'keep' ? tierLabel(us.tier ?? 1) : '', hot]
        .filter(Boolean)
        .join(' · ');
      const active =
        list.length &&
        (army
          ? units.length === list.length && units.every((e) => list.includes(e))
          : units.length === 1 && list.includes(lead));
      const count =
        key === 'hero'
          ? us.respawn
            ? Math.ceil(us.respawn) + 's'
            : 'Lv ' + (list[0]?.level || 1)
          : key === 'keep'
            ? ['I', 'II', 'III'][(us.tier ?? 1) - 1]
            : list.length;
      return (
        '<button data-quick="' +
        key +
        '" title="' +
        title +
        '" aria-label="' +
        title +
        '" class="' +
        (active ? 'active' : '') +
        '">' +
        badge(face, us.hero, us.race) +
        '<span class="quickLabel">' +
        quickLabels[key] +
        '</span>' +
        '<kbd>' +
        hot +
        '</kbd><span class="count">' +
        count +
        '</span></button>'
      );
    })
    .join('');
  update('quick', quick);
  const playerHero = own(g, 'hero')[0];
  const points = playerHero && growth(us, playerHero.level);
  if (playerHero && playerHero.level !== ui.lastLevel) {
    ui.levelAt = ui.lastLevel ? g.time : 0;
    ui.lastLevel = playerHero.level;
  }
  const left = points ? points.skillsLeft + points.attributesLeft : 0;
  update(
    'masterySlot',
    (points
      ? '<button id="growthKey" class="' +
        (left ? 'unspent' : '') +
        '" aria-haspopup="dialog" title="Hero growth"><span>Allocate</span> ' +
        (left ? '+' + left : '') +
        ' <kbd>P</kbd></button>'
      : '') +
      masteryButton(g) +
      (playerHero ? preparation(g, left) : ''),
  );
  if (!g.story && g.objectives && !$('warWatch').querySelector(':active'))
    update('warWatch', strategicHud(g));
  const hero = own(g, 'hero')[0];
  const inDanger = hero && hero.hp < hero.maxHp * 0.25 && g.time - hero.hitTime < 4;
  $('field').classList.toggle('critical', !!inDanger);
  const raid = g.ai.incoming;
  const keep = own(g, 'keep')[0];
  const siege = keep && g.time - keep.hitTime < 7;
  const inbound = raid && g.time < raid.until && g.entities.some((e) => raid.ids.includes(e.id));
  $('warning').hidden = !(siege || inbound);
  if (siege || inbound) {
    $('warning').classList.toggle('siege', !!siege);
    update('threat', siege ? (g.lanes ? 'Fountain under attack' : 'Keep under attack') : 'Incoming raid');
  }
  update('packBar', packBar(us, own(g, 'hero')[0]));
  if (single(g)) {
    $('jobs').hidden = $('production').hidden = true;
    updateMission(g, ui);
  } else showEconomy(g, ui);
  $('dial').title = tr(Math.cos((g.time * Math.PI) / 90) > 0 ? 'Daylight' : 'Moonlight');
  $('dial').classList.toggle('night', Math.cos((g.time * Math.PI) / 90) < 0);
  $('dial').style.setProperty('--rotation', g.time * 2 + 'deg');
  $('inspect').onclick ??= useStep;
  update('inspect', details(g, units, ui.smart));
  update('orders', controls(g, units, ui.mode));
  const lines = g.messages
    .filter((m) => g.time - m.time < 4.5)
    .slice(-2)
    .map((m) => m.text);
  const advice = coaching(g, ui, playerHero, points);
  if (ui.notice?.until > g.time) lines.push(ui.notice.text);
  else if (g.preparing) lines.length = 0;
  else if (advice && !lines.length) lines.push(advice);
  else if (single(g)) {
    if (!hero) lines.push('Your hero revives automatically.');
    else if (!lines.length && g.time < 6 && !ui.ordered)
      lines.push(
        g.lanes
          ? 'Press a lane to join the push.'
          : 'Follow the golden mark. Press F2 to travel to your objective. Make choices to shape the ending.',
      );
  } else if (!lines.length && g.time < 7 && !ui.ordered)
    lines.push(
      ui.smart
        ? lead?.kind === 'worker'
          ? 'Click a mine or tree to gather  ·  Right-drag to pan'
          : 'Click to move or attack  ·  Spend gold and timber in Build or Train'
        : 'Right-click to move  ·  A to attack move  ·  ? for help',
    );
  update(
    'tips',
    lines
      .slice(-2)
      .map((t) => '<span>' + t + '</span>')
      .join(''),
  );
  $('intent').hidden = !ui.mode;
  if (ui.mode)
    update(
      'intent',
      tr(ui.mode.label) +
        (ui.mode.action === 'cast'
          ? ' · ' + tr(ui.mode.aim) + ' · ' + guideText('aim')
          : ui.mode.aim
            ? ' · ' + ui.mode.aim
            : '  ·  Click to confirm'),
    );
}
export function summary(g) {
  const s = g.sides[0];
  return (
    '<p>' +
    heroes[s.hero].name +
    ' · ' +
    races[s.race].name +
    ' vs ' +
    races[g.sides[1].race].name +
    ' · ' +
    difficulty[g.difficulty] +
    '</p><p>' +
    clock(g.time) +
    ' &nbsp;·&nbsp; ' +
    s.kills +
    ' kills &nbsp;·&nbsp; ' +
    s.camps +
    ' camps cleared</p>' +
    (g.winner === null
      ? ''
      : '<p class="debrief">' +
        [
          tr('Level ' + (own(g, 'hero')[0]?.level ?? s.fallen?.level ?? 1)),
          tr('Hero deaths') + ' ' + (s.heroDeaths || 0),
          tr('Relics') + ' ' + s.relics.length,
          tr('Captured posts') + ' ' + (g.objectives?.stats[0].captures || 0),
          tr('Ashwing') + ' ' + (g.objectives?.stats[0].dragons || 0),
        ].join(' · ') +
        '</p>')
  );
}
export function help(g) {
  const omen = omens[g?.omen];
  return (
    '<header class="guide-heading"><div class="eyebrow">Field guide</div><h3 id="guideTitle">Take the red keep</h3></header>' +
    '<div class="guide-body" role="region" aria-labelledby="guideTitle" tabindex="0">' +
    (g?.survey
      ? '<p>Send one soldier to search the east bank while you build. The scout returns when wounded or after finding the enemy.</p><p>Press Z to send or recall a scout. Press G to view your discoveries.</p>'
      : '<p>Start in the southwest. Train troops at your barracks and build houses for supply. Clear the green camp northeast of home for your first level. Cross the river and destroy the enemy keep.</p>') +
    '<dl>' +
    (omen && omen !== omens.classic ? '<dt>' + omen.name + '</dt><dd>' + omen.desc + '</dd>' : '') +
    '<dt>Resource post</dt><dd>' +
    captureGuide(g) +
    '</dd><dt>Ashwing</dt><dd>Use G to send troops to the central bridge. Most damage wins the blessing. Stun or silence the dragon while it prepares its blast.</dd><dt>Equipment</dt><dd>Press I and open the forge to combine carried items.</dd><dt>Crown titan</dt><dd>Leave the orange circle or stun the titan before the shockwave hits.</dd><dt>Camp patrols</dt><dd>Check the tactical map for respawn timers. Leave the area clear. Returning patrols give a consumable and 40% gold, timber and XP.</dd><dt>Hero growth</dt><dd>Press P to allocate attributes and upgrade skills.</dd><dt>Talents · L</dt><dd>Choose one talent at levels 5 and 9. Your ultimate unlocks at 6. The level cap is 10.</dd><dt>Defend · F3</dt><dd>Send every fighter home. They ignore distractions until they reach the keep.</dd><dt>Faction traits</dt><dd>Each faction has four heroes. Its tower and one regular troop share a combat trait. Check their abilities in Build and Train.</dd><dt>Tech tree · Y</dt><dd>Advance your keep, build a special structure and train advanced troops or research new abilities.</dd><dt>Build · V</dt><dd>Choose a structure and click the ground, or click Auto to build near home. A worker will return to gathering when done.</dd><dt>Train · N</dt><dd>Click a unit to queue it at the next available building. Click its progress to find the building. F2 selects all fighters.</dd><dt>Smart click</dt><dd>Click allies to select, ground to move and enemies to attack. Click a mine or tree with a worker to gather. Click a damaged structure to repair it.</dd><dt>Selection</dt><dd>Drag a box, double-click for all visible units of one type, or Shift-click to add or remove. Alt-click to inspect. Z clears the selection.</dd><dt>Right click</dt><dd>Give orders, follow an ally or set a rally point. Right-click cancels targeting.</dd><dt>Classic</dt><dd>Use the mouse button on the top bar to switch to selection-only left clicks.</dd><dt>A + click</dt><dd>Attack move. You can also target the minimap.</dd><dt>Squad portraits</dt><dd>Click to select one unit or target a spell. Shift-click to remove a unit.</dd><dt>Q W E R T</dt><dd>Skills unlock at levels 1–4. The ultimate unlocks at level 6.</dd><dt>Shift + Q W E R T</dt><dd>Hold Shift to aim quick summons or pick a lock target. Press an area spell twice to auto-aim.</dd><dt>F1 / F2</dt><dd>Hero / all combat units</dd><dt>B / C / H</dt><dd>Worker / barracks / keep</dd><dt>Alt</dt><dd>Show all visible health bars.</dd><dt>Ctrl + 1–9</dt><dd>Bind a group. Press its number to recall.</dd><dt>Inventory · I</dt><dd>Press I for six active and six reserve slots. Potions stack. Only active gear grants bonuses. Click a potion or use Alt + 1–6.</dd><dt>Neutral shop · J</dt><dd>Click a shop on the field or tactical map. Trade when your hero is nearby.</dd><dt>G</dt><dd>Open the tactical map to inspect camps and send your troops.</dd><dt>Camera</dt><dd>Right or middle drag, arrow keys or minimap. Scroll to zoom. Space centers selection.</dd><dt>Esc</dt><dd>Cancel targeting, pause or save.</dd></dl>' +
    '<p>Gold diamonds mark mines. Numbered camps hold gold, timber and relics that restore your hero. Clear a mine and build an outpost to shorten gathering trips. A forge unlocks your elite unit in the barracks. Each race fields its own elite troop. Try the Frostguard to slow enemies or the Wraith to steal health.</p>' +
    '</div><button class="trim" id="back">Back</button>'
  );
}
