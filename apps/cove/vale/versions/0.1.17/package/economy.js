import { language, tr, translate } from './locale.js';
import { definition, canBuild, eliteKinds, command, races, trees, techReason } from './engine.js';
import { badge, champion } from './art.js';
import { price, techPanel, tierLabel } from './tech-panel.js';

const structures = ['house', 'barracks', 'tower', 'forge', 'outpost'];
const work = {
  house: 'Add 8 supply',
  barracks: 'Train more troops',
  tower: 'Defend a route',
  forge: 'Unlock elites & upgrades',
  outpost: 'Drop off gold & timber',
  worker: 'Gather or build',
  guard: 'Melee infantry',
  archer: 'Ranged support',
  siege: 'Triple damage to buildings',
  upgrade: 'Army damage +15%',
  warden: 'Restore nearby allies',
  thorn: 'Slowing arrows',
  reaver: 'Sweeping axe strikes',
  frostguard: 'Heavy slowing blows',
  wraith: 'Drain health at range',
};
const mine = (g) => g.entities.filter((e) => e.team === 0 && e.hp > 0);
const free = (e) => e.kind === 'worker' && (e.order === 'idle' || e.order === 'gather');
const producers = (units, kind, d) =>
  units.filter(
    (e) =>
      e.progress === 1 &&
      e.kind === (d.producer || (kind === 'worker' ? 'keep' : kind === 'upgrade' ? 'forge' : 'barracks')),
  );
export function requirement(g, units, kind) {
  const s = g.sides[0];
  const requires = (role) => 'Requires · ' + definition(s.race, role).name;
  const d = definition(s.race, kind);
  if (d.race != null) {
    const blocked = techReason(g, 0, kind);
    if (blocked) return blocked;
  }
  if (d.building) {
    if (!units.some(free)) return 'Free a worker';
    if (kind === 'house' && s.cap >= 72) return 'Supply at maximum';
  } else {
    if (
      (eliteKinds.includes(kind) || kind === 'upgrade') &&
      !units.some((e) => e.kind === 'forge' && e.progress === 1)
    )
      return requires('forge');
    const list = producers(units, kind, d);
    if (!list.length) return requires(kind === 'worker' ? 'keep' : 'barracks');
    if (list.every((e) => e.queue.length >= 5)) return 'Queue full';
    if (kind === 'upgrade' && s.upgrade + list.reduce((n, e) => n + e.queue.length, 0) >= 3)
      return 'Fully upgraded';
    if (s.used + d.supply > s.cap) return requires('house');
  }
  if (d.gold > s.gold) return 'Need ' + (d.gold - s.gold) + ' more gold';
  if (d.wood > s.wood) return 'Need ' + (d.wood - s.wood) + ' more timber';
  return '';
}
export function autoSite(g, kind) {
  const units = mine(g);
  const keep = units.find((e) => e.kind === 'keep');
  if (!keep) return;
  const radius = definition(g.sides[0].race, kind).r;
  const troops = units.filter((e) => e.speed && e.kind !== 'worker');
  let fallback;
  // Leave resource lanes clear and prefer a forward tower site.
  const start = kind === 'tower' ? -0.76 : -1.67;
  for (const r of [6.7, 8.2, 10, 12, 14])
    for (let j = 0; j < 28; j++) {
      const a = start + (Math.ceil(j / 2) * (j % 2 ? 1 : -1) * Math.PI) / 14;
      const x = Math.round(keep.x + r * Math.cos(a)),
        z = Math.round(keep.z + r * Math.sin(a));
      if (x < keep.x - 2 && z > keep.z - 5 && z < keep.z + 5) continue;
      if (canBuild(g, kind, x, z)) continue;
      // Stationary guards close to a foundation can block the builder's approach.
      if (troops.every((e) => Math.hypot(e.x - x, e.z - z) > radius + e.r + 1.1)) return { x, z };
      fallback ??= { x, z };
    }
  return fallback;
}
// These orders use the same costs, reservations and validation as direct orders.
export function produce(g, kind, site) {
  const units = mine(g),
    s = g.sides[0],
    d = definition(s.race, kind);
  const error = requirement(g, units, kind);
  if (error) return { error };
  if (d.building) {
    if (!site) return { error: 'Choose a position on the battlefield.' };
    const rank = (e) => (e.order === 'idle' ? 0 : 120) + Math.hypot(site.x - e.x, site.z - e.z);
    const worker = units.filter(free).sort((a, b) => rank(a) - rank(b))[0];
    const resume = worker.order === 'gather' ? worker.target : null;
    const error = command(g, [worker.id], 'build', { kind, ...site });
    if (!error && resume) worker.resumeNode = resume;
    return { error, worker };
  }
  return {
    error: command(
      g,
      producers(units, kind, d).map((e) => e.id),
      d.research ? 'research' : kind === 'upgrade' ? 'upgrade' : 'train',
      kind,
    ),
  };
}
const byId = (id) => document.getElementById(id);
export function showEconomy(g, ui) {
  const panel = byId('production'),
    s = g.sides[0],
    units = mine(g);
  const jobs = units.filter((e) => e.progress < 1 || e.queue.length);
  const count = jobs.reduce((n, e) => n + (e.progress < 1 ? 1 : e.queue.length), 0);
  for (const b of byId('spend').querySelectorAll('button')) {
    b.setAttribute('aria-expanded', String(b.dataset.tab === ui.panel));
  }
  const jobsButton = byId('jobs');
  jobsButton.hidden = !count;
  if (count) {
    const e = jobs[0],
      q = e.queue[0],
      k = q?.kind || e.kind,
      progress = q?.progress ?? e.progress;
    jobsButton.dataset.job = e.id;
    jobsButton.style.setProperty('--job', 100 * progress + '%');
    jobsButton.textContent =
      tr(definition(s.race, k).name) +
      ' · ' +
      Math.floor(progress * 100) +
      '%' +
      (count > 1 ? '  +' + (count - 1) : '');
  }
  const tech = ui.panel === 'tech';
  const tier = s.tier ?? 1;
  const tag = byId('tierBadge');
  if (tag) {
    const roman = ['I', 'II', 'III'][tier - 1];
    if (tag.textContent !== roman) tag.textContent = roman;
    tag.title = tr('Current tier · ' + tierLabel(tier));
  }
  panel.classList.toggle('tree-open', tech);
  panel.hidden = !ui.panel;
  if (!ui.panel) return;
  const build = ui.panel === 'build';
  const tree = trees[s.race];
  const rows = (
    tech
      ? []
      : build
        ? [...structures, ...tree.buildings]
        : ['worker', 'guard', 'archer', 'siege', eliteKinds[s.race], 'upgrade', ...tree.units]
  ).map((kind) => {
    const d = definition(s.race, kind),
      err = requirement(g, units, kind);
    const art = kind === 'upgrade' ? champion(7) : badge(kind, s.hero, s.race);
    return (
      '<div class="purchase ' +
      (err ? 'short' : '') +
      '"><button data-item="' +
      kind +
      '" title="' +
      d.desc +
      '">' +
      art +
      '<span class="what"><strong>' +
      d.name +
      '</strong><small>' +
      (err || (kind === 'outpost' ? work[kind] + ' · ' + d.note : d.note || work[kind] || d.desc)) +
      '</small></span><span class="price">' +
      price(d) +
      '<small>' +
      d.time +
      's</small></span></button>' +
      (build
        ? '<button data-auto="' +
          kind +
          '" title="Automatically choose a site near your keep" aria-label="Auto build ' +
          d.name +
          '">Auto</button>'
        : '') +
      '</div>'
    );
  });
  const list = jobs
    .map((e) => {
      const q = e.queue[0],
        k = q?.kind || e.kind;
      return (
        '<button class="goto" data-job="' +
        e.id +
        '">' +
        definition(s.race, k).name +
        ' · ' +
        Math.floor((q?.progress ?? e.progress) * 100) +
        '%' +
        (e.queue.length > 1 ? ' +' + (e.queue.length - 1) + ' queued' : '') +
        ' ↗</button>'
      );
    })
    .join('');
  const header =
    '<header>' +
    races[s.race].name +
    ' · ' +
    (tech ? 'Tech tree' : build ? 'Build structures' : 'Train & upgrade') +
    '<button data-close aria-label="Close">×</button></header>';
  const body = tech
    ? techPanel(s.race, g, (kind) => requirement(g, units, kind))
    : '<p>' +
      (build
        ? 'Pick a site or use Auto near your keep. A worker is assigned for you.'
        : 'Click a unit to queue it.<br>' +
          definition(s.race, 'house').name +
          ' · Add 8 supply<br>' +
          definition(s.race, 'forge').name +
          ' · Unlocks · ' +
          definition(s.race, eliteKinds[s.race]).name) +
      '</p>' +
      rows.join('');
  const html = header + body + (list ? '<footer>' + list + '</footer>' : '');
  if ((panel.dataset.last !== html || panel.lang !== language()) && !panel.querySelector('button:active')) {
    const scroll = panel.dataset.mode === ui.panel ? panel.scrollTop : 0;
    panel.dataset.mode = ui.panel;
    const focused = panel.contains(document.activeElement) ? document.activeElement.dataset.kind : null;
    panel.innerHTML = html;
    panel.lang = language();
    translate(panel);
    panel.dataset.last = html;
    if (focused) panel.querySelector('[data-kind="' + focused + '"]')?.focus({ preventScroll: true });
    panel.scrollTop = scroll;
  }
}
