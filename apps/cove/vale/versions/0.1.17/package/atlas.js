import { explored, progress } from './scouting.js';
import { captureGuide, campXP } from './omens.js';
// The atlas pauses the match. Use the same live camp roster, sight mask and
// coordinate transform as the minimap so no enemy movements are revealed.
import { W, H, camps, starts, shops, mines, mapName } from './map.js';
import { makeRadar, standardPath, drakePath, postTint, drakeTint } from './radar.js';
import { defs, campLoot, campDelay } from './engine.js';
import { items, refillItem } from './items.js';
import { icon } from './art.js';
import { tr } from './locale.js';

function duration(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function objectiveEntries(g) {
  const state = g.objectives;
  if (!state) return [];
  if (g.story)
    return g.story.waypoint
      ? [
          {
            id: 'quest',
            name: tr('Current objective'),
            status: tr(g.story.goal),
            point: g.story.waypoint,
            tint: '#ffdb7c',
          },
        ]
      : [];
  const entries = state.sites.map((point, id) => {
    const status = point.contested
      ? 'Contested'
      : (['Under your control', 'Rival control'][point.owner] ?? 'Unclaimed');
    return {
      id: String(id),
      point,
      name: tr(id === 0 ? 'Westwatch' : 'Eastwatch'),
      status: tr(status),
      tint: postTint(point),
    };
  });
  const boss = state.boss;
  const beast = g.entities.find((e) => e.id === boss.id && e.hp > 0);
  entries.push({
    id: 'boss',
    point: boss,
    beast,
    name: tr('Ashwing'),
    tint: drakeTint(!!beast),
    status: beast
      ? Math.ceil((100 * beast.hp) / beast.maxHp) + '% ' + tr('HP')
      : duration(Math.max(0, Math.ceil(boss.at - g.time))),
  });
  return entries;
}
function objectiveMenu(entries) {
  if (!entries.length) return '';
  return `<div class="strategic-links">${entries
    .map(
      ({ id, name, status, tint }) =>
        `<button data-objective="${id}" style="--tint:${tint}">
        <svg viewBox="-3.2 -3.2 6.4 6.4" fill="currentColor" aria-hidden="true"><path d="${id === 'boss' ? drakePath : standardPath}"/></svg>
        <span>${name}</span><small>${status}</small>
      </button>`,
    )
    .join('')}</div>`;
}
function objectivePins(entries) {
  return entries
    .map(
      ({ id, name, point, status }) =>
        `<button data-pin="${id}" aria-label="${name} · ${status}" title="${name} · ${status}" style="left:${(100 * point.x) / W}%;top:${(100 * point.z) / H}%"></button>`,
    )
    .join('');
}
const resources = (g, gold, wood) =>
  g.lanes || g.story
    ? icon('gold') + ' +' + gold
    : `${icon('gold')} +${gold} &nbsp; ${icon('wood')} +${wood}`;
function postDetails(g, { point, status, tint }) {
  const income =
    point.owner == null
      ? ''
      : '<small>' +
        (point.contested
          ? tr('Income paused')
          : tr('Next payout') + ' · ' + duration(Math.max(0, Math.ceil(15 - (point.held || 0))))) +
        '</small>';
  const ownership = point.contested
    ? '<small>' + tr(['Under your control', 'Rival control'][point.owner] ?? 'Unclaimed') + '</small>'
    : '';
  const progress =
    point.claim != null && point.progress > 0
      ? `<div class="chartStats">${tr(point.claim === 0 ? 'Your troops' : 'Rival troops')}<b>${Math.floor(point.progress * 100)}%</b></div>
       <progress class="${point.claim === 1 ? 'enemy' : ''}" max="1" value="${point.progress}" aria-label="${tr(point.claim === 0 ? 'Your troops' : 'Rival troops')}"></progress>`
      : '';
  return `<div class="camp-clock" style="border-color:${tint}">${tr('Resource post')}<strong style="color:${tint}">${status}</strong></div>
      ${ownership}${progress}
      <p>${tr(captureGuide(g))}</p>
      <div class="chartStats"><b>${tr('Every 15s')}</b><span>${resources(g, 12, 6)}</span></div>${income}
      <p>${tr('Capture and income pause while contested.')}</p>`;
}
function bossDetails(g, { beast, status, tint }) {
  const [you, rival] = g.objectives.boss.damage ?? [0, 0];
  const share = Math.round((100 * you) / (you + rival || 1));
  const contribution =
    beast && you + rival > 0
      ? `<div class="bar-share"><span>${tr('Your troops')} ${share}%</span><span>${tr('Rival troops')} ${100 - share}%</span></div>`
      : '';
  const holder = g.objectives.boon?.findIndex((t) => t > g.time) ?? -1;
  const buff =
    holder === -1
      ? ''
      : `<div class="camp-clock">${tr(holder === 0 ? 'Your blessing' : 'Enemy blessing')}<strong>${duration(Math.ceil(g.objectives.boon[holder] - g.time))}</strong></div>`;
  const display = beast ? Math.ceil(beast.hp) + ' / ' + beast.maxHp : tr('Awakens in') + ' ' + status;
  return `<div class="camp-clock" style="border-color:${tint}">${tr('World boss')}<strong>${display}</strong></div>
      ${beast ? `<progress class="beast-hp" max="${beast.maxHp}" value="${beast.hp}" aria-label="${tr('HP')}"></progress>` : ''}
      <b>${tr('Most damage wins')}</b>
      ${contribution}
      <p>${resources(g, 100, 50)}<br>${tr('Nearby hero')} +${g.difficulty === 0 ? 280 : 140} ${tr('XP')}</p>
      <p>${tr('Weapon damage against units +10% for 60s. Buildings are unaffected.')}</p>
      ${buff}<small>${tr('Interrupt with a stun or silence for +25% damage against Ashwing for 3s.')}</small>
      <small>${tr('Returns 4 min after defeat.')}</small>`;
}

export function showAtlas(g, bounds, party, dialog, close, go, openShop) {
  const packs = new Map();
  for (const e of g.entities) {
    if (e.camp == null || e.hp <= 0 || !explored(g, camps[e.camp])) continue;
    if (!packs.has(e.camp)) packs.set(e.camp, []);
    packs.get(e.camp).push(e.kind);
  }
  const origin = party[0] || starts[0];
  const distance = (id) => Math.hypot(camps[id].x - origin.x, camps[id].z - origin.z);
  const sites = [...packs.keys()].sort(
    (a, b) => camps[a].tier - camps[b].tier || distance(a) - distance(b),
  );
  const cycles = g.campCycles || {};
  const resting = camps
    .map((_, id) => id)
    .filter((id) => !packs.has(id) && cycles[id]?.at > 0 && explored(g, camps[id]))
    .sort((a, b) => Number(cycles[a].blocked) - Number(cycles[b].blocked) || cycles[a].at - cycles[b].at);
  // Snapshot the simulation clock once. Planning and inspecting do not spend match time.
  const clock = (id) => duration(Math.max(0, Math.ceil(cycles[id].at - g.time)));
  const returns = (id) =>
    cycles[id].blocked ? tr('Respawn delayed') : tr('Respawns in') + ' ' + clock(id);
  const heading = (id) => tr('Camp') + ' ' + (id + 1) + ' · ' + tr('Level') + ' ' + camps[id].tier;
  const markers = [...sites, ...resting];
  const entries = objectiveEntries(g);
  dialog(`<div id="atlas">
    <header><div><div class="eyebrow">Tactical map · Battle paused</div><h3>${mapName(g.map)}</h3></div>
    ${objectiveMenu(entries)}
    <button class="trim" id="atlasBack" autofocus>Back</button></header>
    <div class="chart" style="aspect-ratio:${W}/${H}">
      <canvas width="${W * 9}" height="${H * 9}"></canvas>
      ${markers
        .map((id) => {
          const { x, z } = camps[id];
          const live = packs.has(id);
          const label = heading(id) + (live ? '' : ' · ' + returns(id));
          const above = mines.some((p) => Math.abs(x - p.x) < 9 && p.z > z && p.z - z < 10);
          const timer = live
            ? ''
            : `<span class="${above ? 'above' : ''}" aria-hidden="true">${cycles[id].blocked ? 'Ⅱ' : clock(id)}</span>`;
          return `<button data-${live ? 'site' : 'resting'}="${id}" aria-label="${label}" title="${label}" style="left:${(100 * x) / W}%;top:${(100 * z) / H}%">${timer}</button>`;
        })
        .join('')}
    ${shops.map((p, id) => (!explored(g, p) ? '' : `<button data-shop="${id}" aria-label="${tr('Neutral shop')} ${id + 1}" title="${tr('Open shop')}" style="left:${(p.x / W) * 100}%;top:${(p.z / H) * 100}%"></button>`)).join('')}
    ${objectivePins(entries)}
    </div>
    <aside>
      ${g.survey ? '<div class="chartStats"><span>' + tr('Explored') + '</span><b>' + progress(g) + '%</b></div>' : ''}<div class="chartStats"><span>${g.survey ? tr('Known camps') : 'Active camps'}</span><b>${g.survey ? camps.filter((p) => explored(g, p)).length : packs.size} / ${camps.length}</b></div>
      <p>${g.lanes || g.story ? 'Select a marker to send your hero.' : 'Select a marker to inspect or send troops.'}</p>
      <section aria-live="polite" id="campStats"></section>
      <div class="chartActions" ${markers.length || entries.length ? '' : 'hidden'}>
        <button class="trim" id="scout">Scout area</button>
        <button class="primary" id="march">${icon('attack')}Assault camp</button>
      </div>
    </aside></div>`);
  const byId = (id) => document.getElementById(id);
  const root = byId('atlas'),
    canvas = root.querySelector('canvas');
  makeRadar(canvas, g)(
    g,
    bounds,
    party.map((e) => e.id),
  );
  byId('atlasBack').onclick = close;
  canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect();
    go(
      { x: ((e.clientX - rect.left) / rect.width) * W, z: ((e.clientY - rect.top) / rect.height) * H },
      false,
    );
  };
  for (const button of root.querySelectorAll('[data-shop]'))
    button.onclick = () => openShop(shops[Number(button.dataset.shop)]);
  const region = byId('campStats');
  const buttons = root.querySelectorAll('[data-site], [data-resting]');
  const strategic = root.querySelectorAll('[data-objective],[data-pin]');
  const siteId = (button) => Number(button.dataset.site ?? button.dataset.resting);
  const objectiveId = (button) => button.dataset.objective ?? button.dataset.pin;
  const force = `<div class="chartStats"><span>${tr('Marching force')}</span><b>${party.length}</b></div>`;
  function actions(point, enabled, label) {
    byId('scout').onclick = () => go(point, false);
    const march = byId('march');
    march.innerHTML = icon('attack') + tr(label);
    march.disabled = !enabled || !party.length;
    march.onclick = march.disabled ? null : () => go(point, true);
  }
  function chooseObjective(id) {
    root.classList.add('strategy');
    const entry = entries.find((entry) => entry.id === id);
    for (const button of buttons) button.setAttribute('aria-pressed', 'false');
    for (const button of strategic) button.setAttribute('aria-pressed', String(objectiveId(button) === id));
    const { name, point, beast } = entry;
    if (id === 'quest') {
      region.innerHTML = '<h4>' + tr(g.story.goal) + '</h4><p>' + tr(g.story.hint) + '</p>';
      actions(point, true, 'Go to objective');
      return;
    }
    const boss = id === 'boss';
    const claim = party.some((e) => !e.expiresAt && !e.summon);
    const label = boss
      ? 'Fight Ashwing'
      : point.owner === 0
        ? 'Defend post'
        : point.owner === 1
          ? 'Reclaim post'
          : 'Capture post';
    region.innerHTML = `<h4>${name}</h4>${boss ? bossDetails(g, entry) : postDetails(g, entry)}
      ${!boss && !claim ? '<small>' + tr('A hero or permanent troop is required.') + '</small>' : force}`;
    actions(point, boss ? !!beast : point.owner === 0 || claim, label);
  }
  function chooseSite(id) {
    root.classList.remove('strategy');
    for (const button of strategic) button.setAttribute('aria-pressed', 'false');
    const site = camps[id],
      pack = packs.get(id),
      { gold, wood, relic } = campLoot(site.tier, cycles[id]?.clears || 0);
    for (const button of buttons) button.setAttribute('aria-pressed', String(siteId(button) === id));
    const guards = pack
      ? [...new Set(pack)]
          .map((kind) => tr(defs[kind].name) + ' × ' + pack.filter((t) => t === kind).length)
          .join(' · ')
      : tr('Troops and buildings nearby delay respawn.');
    const special = ['wyvern', 'stag', 'manta', 'scarab'].find((kind) => pack?.includes(kind));
    const reward = relic
      ? tr(relic) + ' · ' + tr(['', 'Basic', 'Rare', 'Epic'][site.tier]) + ' ' + tr('Equipment')
      : tr(items[refillItem(id, site.tier, cycles[id].clears)].name) +
        ' · ' +
        40 * campXP(g) +
        '% ' +
        tr('XP');
    const delay = duration(campDelay(site.tier, g));
    region.innerHTML = `<h4>${heading(id)}</h4>
       <div class="camp-clock">${pack ? tr('Respawns after clearing') + ' <strong>' + delay + '</strong>' : returns(id)}</div>
       ${pack ? '<b>' + tr('Defenders') + '</b>' : ''}<p>${guards}</p>
       ${special ? '<small>' + tr(defs[special].desc) + '</small>' : ''}
       <b>${tr(relic ? 'First clear' : 'Repeat clear')}</b>
       <p>${reward}${relic && campXP(g) > 1 ? ' · +20% ' + tr('XP') : ''}<br>${resources(g, gold, wood)}</p>
       ${!relic ? '<small>' + tr('Gear and relics only drop on the first clear.') + '</small>' : ''}
       ${pack ? force : ''}`;
    actions(site, !!pack, 'Assault camp');
  }
  for (const button of buttons) button.onclick = () => chooseSite(siteId(button));
  for (const button of strategic) button.onclick = () => chooseObjective(objectiveId(button));
  if (g.story && entries.length) chooseObjective('quest');
  else if (markers.length) chooseSite(markers[0]);
  else if (entries.length) chooseObjective(entries[0].id);
  else region.textContent = tr('All camps cleared');
}
