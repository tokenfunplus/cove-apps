import { badge, spellArt } from './art.js';
import { races, spells, heroes, heroPools } from './engine.js';
import { modeOf, tagsOf, modeText } from './cast-types.js';
import { tr } from './locale.js';

const keys = 'QWERT';
const paths = {
  all: 'M2 12 12 2l10 10-10 10zM8 12l4-4 4 4-4 4z',
  lock: 'M20 12a8 8 0 1 1-8-8 8 8 0 0 1 8 8M12 1v6m0 10v6M1 12h6m10 0h6M11 12l1-1 1 1-1 1z',
  area: 'M2 16a10 5 0 1 1 20 0 10 5 0 0 1-20 0M12 2v14m-4-4 4 4 4-4',
  line: 'M2 17 15 4m-6 0h6v6M8 21 21 8m-6 0h6v6',
  instant: 'M14 2 4 14h7l-2 8 11-13h-7z',
  summon: 'M3 3l2 12 7 6 7-6 2-12-5 6-4-3-4 3zM8 12l2 2m4 0 2-2',
  form: 'M1 9l7-6v4h9v4H8v4zm22 6-7 6v-4H7v-4h9V9z',
};
function glyph(mode) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${paths[mode]}"/></svg>`;
}
function spellButton({ id, slot, name, desc, modeText }, single) {
  const hotkey = keys[slot];
  return `<button data-hero="${id}" data-slot="${slot}" title="${desc}">
    <span class="finder-icon">${spellArt(id, slot)}<kbd>${hotkey}</kbd></span>
    <span class="finder-label">${name}<span>${modeText}${slot === 4 ? ' · ' + tr('Ultimate') : ''}</span></span>
    ${single ? `<span class="finder-summary">${desc}</span>` : ''}
  </button>`;
}
function heroRow({ id, race, entries }, current) {
  return `<div class="finder-row" ${current === id ? 'aria-current="true"' : ''}>
    <div class="finder-lead">${badge('hero', id, race)}<div><strong>${tr(heroes[id].name)}</strong><span>${tr(races[race].name)}</span></div></div>
    <div class="finder-bar" style="--slots:${entries.length}">${entries.map((e) => spellButton(e, entries.length === 1)).join('')}</div>
  </div>`;
}

export function openSpellFinder({ dialog, pick, currentHero }) {
  const modes = new Map([['all', tr('All casts')]]);
  const effects = new Set();
  const roster = heroPools.flatMap((pool, race) =>
    pool.map((id) => ({
      id,
      race,
      entries: spells[id].map((spell, slot) => {
        const mode = modeOf(spell),
          label = modeText(spell),
          tags = tagsOf(spell);
        modes.set(mode, tr(label));
        tags.forEach((tag) => effects.add(tag));
        const terms = [heroes[id].name, races[race].name, spell.name, label, ...tags];
        if (slot === 4) terms.push('Ultimate');
        const search = [...terms, ...terms.map(tr)].join(' ').toLowerCase();
        return {
          id,
          slot,
          mode,
          modeText: tr(label),
          tags,
          search,
          name: tr(spell.name),
          desc: tr(spell.desc),
        };
      }),
    })),
  );
  const total = roster.reduce((n, h) => n + h.entries.length, 0);
  const top = ['Stun', 'Poison', 'Summon', 'Transform'].filter((tag) => effects.has(tag));
  const other = [...effects].filter((tag) => !top.includes(tag));
  const modesHTML = Object.keys(paths)
    .filter((mode) => modes.has(mode))
    .map((mode) => `<button data-mode="${mode}">${glyph(mode)}<span>${modes.get(mode)}</span></button>`)
    .join('');
  const tagsHTML = ['', ...top]
    .map((tag) => `<button data-tag="${tag}">${tr(tag || 'All effects')}</button>`)
    .join('');
  const options = other.map((tag) => `<option value="${tag}">${tr(tag)}</option>`).join('');
  dialog(`<section class="codex finder">
    <header><h3>Spell finder</h3><output aria-live="polite" tabindex="-1" autofocus></output>
      <input id="finderSearch" type="search" spellcheck="false" autocomplete="off" aria-label="Hero or spell" placeholder="${tr('Hero or spell')}">
      <button id="back" aria-label="Close">×</button>
    </header>
    <div class="finder-modes">${modesHTML}</div>
    <div class="finder-tags">${tagsHTML}
      ${options ? `<select aria-label="${tr('More effects')}"><option value="">${tr('More effects')}</option>${options}</select>` : ''}
    </div>
    <div class="pages"></div>
    <footer><span>Choose a spell to select its hero and watch it in action.</span><button data-clear>Clear filters</button></footer>
  </section>`);
  const panel = document.querySelector('#dialogContent .finder');
  const results = panel.querySelector('.pages'),
    search = panel.querySelector('input'),
    extra = panel.querySelector('select');
  let mode = 'all',
    tag = '';
  function render() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    const matches = roster
      .map((h) => ({
        ...h,
        entries: h.entries.filter(
          (e) =>
            (mode === 'all' || mode === e.mode) &&
            (!tag || e.tags.includes(tag)) &&
            words.every((w) => e.search.includes(w)),
        ),
      }))
      .filter((h) => h.entries.length);
    for (const el of panel.querySelectorAll('[data-mode]'))
      el.setAttribute('aria-pressed', String(el.dataset.mode === mode));
    for (const el of panel.querySelectorAll('[data-tag]'))
      el.setAttribute('aria-pressed', String(el.dataset.tag === tag));
    if (extra) extra.value = other.includes(tag) ? tag : '';
    const count = matches.reduce((n, h) => n + h.entries.length, 0);
    panel.querySelector('output').textContent = count + ' / ' + total;
    panel.querySelector('[data-clear]').disabled = !(tag || mode !== 'all' || search.value);
    results.innerHTML =
      matches.map((h) => heroRow(h, currentHero)).join('') || `<p>${tr('No matching spells')}</p>`;
    results.scrollTop = 0;
  }
  panel.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'back') return panel.closest('dialog').close();
    const data = b.dataset;
    if ('slot' in data) return pick(Number(data.hero), Number(data.slot));
    if ('clear' in data) {
      mode = 'all';
      tag = '';
      search.value = '';
    }
    if ('mode' in data) mode = data.mode === mode ? 'all' : data.mode;
    if ('tag' in data) tag = data.tag === tag ? '' : data.tag;
    render();
  };
  search.oninput = render;
  search.onkeydown = (e) => {
    if (!e.isComposing && e.key === 'Enter') results.querySelector('button')?.click();
  };
  if (extra)
    extra.onchange = () => {
      tag = extra.value;
      render();
    };
  render();
}
