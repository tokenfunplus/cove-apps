import { definition, trees } from './engine.js';
import { badge, icon } from './art.js';

const stages = ['I', 'II', 'III'];
export const tierLabel = (n) => 'Tier ' + stages[n - 1];
export function seat(s) {
  return trees[s.race].ages[(s.tier ?? 1) - 2] || 'keep';
}

export function price(d) {
  return ['gold', 'wood', 'supply']
    .filter((k) => d[k])
    .map((k) => '<span class="cost-' + k + '" title="' + k + '">' + icon(k) + d[k] + '</span>')
    .join('');
}

// A production branch is anchored to the structure that actually offers both orders.
// The same view doubles as the reference page in setup and the pause menu.
export function techPanel(race, g = null, check = null) {
  const tree = trees[race],
    side = g?.sides[0],
    units = g?.entities.filter((e) => e.team === 0 && e.hp > 0) ?? [];
  const tier = side?.tier ?? 1;
  const entry = (kind) => definition(race, kind);
  const keys = [...tree.ages, ...tree.buildings, ...tree.studies, ...tree.units];
  const roots = [
    'keep',
    ...new Set(
      keys.flatMap((k) => entry(k).requires || []).filter((k) => k !== 'keep' && !keys.includes(k)),
    ),
  ];
  // Walk up to completed milestones only. Losing an old building doesn't
  // undo research, but a destroyed producer must be built again.
  const finished = new Set(units.filter((e) => e.progress === 1).map((e) => e.kind));
  for (const k of tree.ages) if (tier >= entry(k).age) finished.add(k);
  for (const k of tree.studies) if (side?.tech?.[k]) finished.add(k);
  function prerequisites(kind) {
    const path = [];
    const seen = new Set(['keep']);
    function visit(k) {
      const d = entry(k);
      for (const parent of [...(d.requires || []), d.producer]) {
        if (!parent || seen.has(parent) || (check && finished.has(parent))) continue;
        seen.add(parent);
        visit(parent);
        path.push('<span>' + entry(parent).name + '</span>');
      }
    }
    visit(kind);
    return path.length ? '<span class="tech-needs">Requires</span> · ' + path.join(' + ') : '';
  }
  function node(kind, base = false) {
    const d = entry(kind);
    const keep = kind === 'keep';
    const ready = d.building && units.find((e) => e.kind === kind && e.progress === 1);
    const done = keep || ((d.building || d.research) && finished.has(kind));
    const source = d.building
      ? units.find((e) => e.kind === kind && e.progress < 1)
      : units.find((e) => e.queue.some((q) => q.kind === kind));
    const job = d.building ? source : source?.queue.find((q) => q.kind === kind);
    const single = d.building || d.research;
    const busy = !done && job && single;
    const missing = !busy && !done && check ? check(kind) : '';
    const state = done ? 'complete' : busy ? 'busy' : !check ? 'future' : missing ? 'locked' : 'ready';
    const action = d.age ? 'Advance' : d.research ? 'Research' : d.building ? 'Auto build' : 'Train';
    const jump = done ? ready : busy ? source : null;
    let attr = '';
    if (check) {
      if (jump) attr = 'data-job="' + jump.id + '"';
      else if (state === 'ready') attr = (d.building ? 'data-auto' : 'data-item') + '="' + kind + '"';
      else attr = 'disabled';
    }
    const needs = !check || missing ? prerequisites(kind) : '';
    const pct = job ? Math.floor(job.progress * 100) : 0;
    const queued = job && !d.building && source.queue[0] !== job;
    const status = done
      ? '<span>Completed</span>'
      : busy
        ? queued
          ? '<span>queued</span>'
          : pct + '%'
        : needs || missing || action;
    const label = keep
      ? tierLabel(1)
      : d.age
        ? tierLabel(d.age)
        : d.building
          ? 'Build'
          : d.research
            ? 'Research'
            : 'Train';
    const marker = job && !done ? '<i class="tech-progress" style="--progress:' + pct + '%"></i>' : '';
    const tag = check ? 'button' : 'div';
    const cost = keep ? '' : '<div class="tech-cost">' + price(d) + '<span>' + d.time + 's</span></div>';
    const bonus = d.age
      ? '<div class="tech-bonus">+' +
        (d.age === 2 ? '450' : '650') +
        ' <span>HP</span> · +' +
        (d.age === 2 ? '6' : '8') +
        ' <span>Attack</span> · +6 <span>supply</span></div>'
      : '';
    const detail = (base ? '' : '<div class="tech-desc">' + d.desc + '</div>') + bonus;
    const footer = check
      ? '<div class="tech-order' + (needs ? ' tech-path' : '') + '">' + status + '</div>'
      : needs
        ? '<div class="tech-req">' + needs + '</div>'
        : '';
    return (
      '<' +
      tag +
      ' ' +
      attr +
      ' class="tech-node ' +
      state +
      (d.age ? ' promotion' : '') +
      '" data-kind="' +
      kind +
      '" title="' +
      d.desc +
      '">' +
      '<div class="tech-name">' +
      badge(kind, side?.hero, race) +
      '<div><span>' +
      label +
      '</span><strong>' +
      d.name +
      '</strong></div></div>' +
      detail +
      cost +
      footer +
      marker +
      '</' +
      tag +
      '>'
    );
  }
  const branches = tree.ages
    .map(
      (age, i) =>
        '<div class="tech-branch">' +
        node(age) +
        node(tree.buildings[i]) +
        '<div class="tech-fork">' +
        node(tree.units[i]) +
        node(tree.studies[i]) +
        '</div></div>',
    )
    .join('');
  return (
    '<div class="tech-tree race-' +
    race +
    (check ? ' live' : ' reference') +
    '"><div class="tech-roots">' +
    roots.map((k) => node(k, true)).join('') +
    '</div>' +
    branches +
    '</div>'
  );
}
