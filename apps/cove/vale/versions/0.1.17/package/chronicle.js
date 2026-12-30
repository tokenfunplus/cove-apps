import { badge, crest, icon } from './art.js';
import { heroes, races, heroPools } from './engine.js';
import { lore } from './lore.js';
import { tr, translate } from './locale.js';
import { mapName } from './map.js';
import { omens } from './omens.js';

const el = (id) => document.getElementById(id);
export function storybook({ dialog, close, setup, pick, people = false }) {
  let race = setup.race,
    hero = setup.hero;
  dialog(`<section id="chronicles"><header><h3>The chronicles</h3><button aria-label="Close" id="back">×</button></header>
    <nav><button aria-pressed="${!people}">The bridge</button><button aria-pressed="${people}">Heroes of the Vale</button></nav>
    <section id="leaves"></section></section>`);
  el('back').onclick = close;
  const tabs = el('chronicles').querySelectorAll('nav button');
  const leaves = el('leaves');
  function render() {
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', Boolean(i) === people));
    if (!people) {
      leaves.innerHTML = `<div class="annals"><div class="storyView"><p>${lore.prologue}</p></div>
       <div class="valley"><article><h4>${icon('map')}${mapName('vale')}</h4><p>${lore.maps.vale}</p></article>
       <article><h4>${icon('map')}${mapName('reach')}</h4><p>${lore.maps.reach}</p></article></div>
       <div class="testimony">${[
         ['west', 'Westwatch'],
         ['east', 'Eastwatch'],
         ['boss', 'Ashwing'],
       ]
         .map(([key, title]) => `<article><h4>${title}</h4><p>${lore.objectives[key]}</p></article>`)
         .join('')}</div></div>`;
    } else {
      leaves.innerHTML = `<div class="people"><div class="houses">${races.map((r, i) => `<button data-house="${i}" aria-pressed="${i === race}">${crest(i)}<span>${r.name}</span></button>`).join('')}</div>
       <p class="origin">${lore.factions[race]}</p>
       <div class="personal">${heroPools[race].map((id) => `<button data-person="${id}" aria-pressed="${id === hero}">${badge('hero', id, race)}<div><strong>${heroes[id].name}</strong><p>${lore.heroes[id]}</p></div></button>`).join('')}</div>
       <button class="primary" id="chooseFromBook">Take command · ${heroes[hero].name}</button></div>`;
      for (const btn of leaves.querySelectorAll('[data-house]'))
        btn.onclick = () => {
          race = +btn.dataset.house;
          hero = heroPools[race][0];
          render();
          leaves.querySelector('[data-house][aria-pressed=true]').focus({ preventScroll: true });
        };
      for (const btn of leaves.querySelectorAll('[data-person]'))
        btn.onclick = () => {
          hero = +btn.dataset.person;
          for (const entry of leaves.querySelectorAll('[data-person]'))
            entry.setAttribute('aria-pressed', +entry.dataset.person === hero);
          el('chooseFromBook').textContent = tr('Take command') + ' · ' + tr(heroes[hero].name);
        };
      el('chooseFromBook').onclick = () => {
        close();
        pick(race, hero);
      };
    }
    translate(leaves);
  }
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        people = !!i;
        render();
      }),
  );
  render();
}

export function chooseRules(setup, dialog, close, pick) {
  const art = { classic: 'map', swift: 'wind', hunt: 'wolf', siege: 'attack', random: 'ashwing' };
  dialog(`<section id="omens"><header><h3>Battle rules</h3><button aria-label="Close" id="back">×</button></header>
   <p>Change the rules for both sides.</p>
   ${Object.entries(omens)
     .map(
       ([id, o]) =>
         `<button class="rulePick" data-omen="${id}" aria-pressed="${id === setup.omen}">${icon(art[id])}<div><strong>${o.name}</strong><p>${o.desc}</p></div></button>`,
     )
     .join('')}</section>`);
  el('back').onclick = close;
  for (const btn of el('omens').querySelectorAll('[data-omen]'))
    btn.onclick = () => {
      pick(btn.dataset.omen);
      close();
    };
}

export function endingLine(g) {
  const won = g.winner === 0;
  const fought = g.objectives.stats[0];
  const both = g.objectives.sites.every((s) => s.owner === 0);
  return won
    ? fought.dragons
      ? 'A warm scale lies in the ash. The last grain cart crosses beneath two vast wings.'
      : both
        ? 'At dawn the guards compare their orders. The seals are false. Both gates swing open.'
        : g.sides[0].camps >= 3
          ? 'Your scouts lead the wagons down a forest trail. By morning, every oven is lit.'
          : 'The old toll bell rings once, then falls silent. The first cart rolls across.'
    : fought.captures
      ? 'The keep is gone. A watchman saves the last cart and its precious seed grain.'
      : 'Across the river a single lamp still burns. Someone is waiting for your return.';
}

export function epilogue(g) {
  const { hero, race } = g.sides[0];
  const won = g.winner === 0;
  const ending = endingLine(g);
  return `<div class="lastPage"><div class="farewell">${badge('hero', hero, race)}<div>
    <div class="eyebrow">${mapName(g.map)} · ${omens[g.omen ?? 'classic'].name}</div>
    <h3>${won ? 'Victory' : 'Defeat'}</h3>
    <span>${won ? 'The enemy keep has fallen.' : 'Your keep has fallen.'}</span></div></div>
    <p>${ending}</p></div>`;
}
