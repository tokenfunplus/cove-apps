import { badge, spellArt } from './art.js';
import { heroes, heroPools, races } from './engine.js';
import { medals, ranks, rankFor, readCareer } from './career.js';
import { items } from './items.js';
import { gearIcon } from './inventory.js';
import { tr } from './locale.js';
import { honorText as text } from './locale-honors.js';

const rankName = (i) => text(['novice', 'scout', 'knight', 'warden', 'marshal', 'legend'][i]);
export const honorsTitle = () => text('title');
export function rewardLine(reward) {
  if (!reward) return '';
  return [
    text('proficiency') + ' +' + reward.xp,
    reward.rankUp && rankName(reward.rank),
    reward.medals.length && text('medals') + ' +' + reward.medals.length,
    reward.collectibles.length && text('collectibles') + ' +' + reward.collectibles.length,
  ].filter(Boolean).join(' · ');
}

const insignia = {
  debut: [0, 4],
  keep: [7, 4],
  duel: [9, 0],
  brawl: [15, 4],
  freedom: [11, 4],
  hunter: [1, 4],
  dragon: [16, 4],
  banner: [10, 2],
  siege: [17, 4],
  arsenal: [5, 1],
  company: [12, 2],
  champion: [6, 4],
};
const name = (hero) => tr(heroes[hero].name);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const stars = (n) => `<span class="honorStars" aria-hidden="true">${ranks.slice(1)
  .map((_, i) => `<i class="${i < n ? 'lit' : ''}"></i>`).join('')}</span>`;

function heroCard(profile, id) {
  const { xp, wins, plays } = profile.heroes[id];
  const rank = rankFor(xp);
  const goal = ranks[rank + 1];
  const percent = goal ? (xp * 100) / goal : 100;
  const race = heroPools.findIndex((pool) => pool.includes(id));
  const labels = [text('classic'), '1v1', '3v3', text('chapters')];
  return `
    <div class="honorPortrait">${badge('hero', id, race)}</div>
    <strong>${name(id)}</strong>
    <span class="honorCaption">${tr(races[race].name)}　·　${rankName(rank)}</span>
    ${stars(rank)}
    <div class="honorBar"><i style="width:${percent}%"></i></div>
    <div class="honorProgress"><span>${text('proficiency')} <b>${xp}${goal ? ' / ' + goal : ''}</b></span>
      <span>${goal ? '→ ' + rankName(rank + 1) : text('highest')}</span></div>
    <div class="honorTotal"><span>${text('plays')} <b>${plays}</b></span><span>${text('wins')} <b>${sum(wins)}</b></span></div>
    <div class="honorRecord">${labels.map((label, i) =>
      `<div><span>${label}</span><b>${wins[i]}</b></div>`).join('')}</div>`;
}

function roster(profile, selected) {
  return `<div class="honorSplit">
    <div aria-live="polite" class="honorFeature">${heroCard(profile, selected)}</div>
    <div class="honorRanks">${heroPools.map((pool, race) => pool.map((id) => {
      const rank = rankFor(profile.heroes[id].xp);
      return `<button data-honor-hero="${id}" aria-pressed="${id === selected}" aria-label="${name(id)} · ${rankName(rank)}">
        ${badge('hero', id, race)}<span>${name(id)}${stars(rank)}</span>
      </button>`;
    }).join('')).join('')}</div>
  </div><p class="honorTip">${text('earn')}</p>`;
}

function achievements(profile, fresh) {
  return `<div class="honorAwards">${medals.map((key) => {
    const earned = profile.medals.includes(key);
    const status = fresh?.includes(key) ? text('fresh') : text(earned ? 'unlocked' : 'locked');
    return `<article class="${earned ? 'earned' : ''}">
      <div class="honorEmblem">${spellArt(...insignia[key])}</div>
      <div><small>${status}</small><strong>${text(key)}</strong><p>${text(key + 'Goal')}</p></div>
    </article>`;
  }).join('')}</div>`;
}

function armory(profile, fresh) {
  return `<div class="honorCabinet">${Object.entries(items).map(([key, item]) => {
    const found = profile.collectibles.includes(key);
    const state = fresh?.includes(key) ? text('fresh') : text(found ? 'unlocked' : 'locked');
    return `<article class="rank${item.tier} ${found ? 'earned' : ''}">
      <div>${gearIcon(key)}<span>${state}</span></div>
      <strong>${tr(item.name)}</strong>
      <p>${tr(item.desc)}</p>
    </article>`;
  }).join('')}</div><p class="honorTip">${text('record')}</p>`;
}

export function showHonors(raw, { dialog, close, hero, reward }) {
  const profile = readCareer(raw);
  const tabs = ['heroes', 'medals', 'collectibles'];
  const counts = [
    [profile.heroes.filter((record) => record.plays).length, heroes.length],
    [profile.medals.length, medals.length],
    [profile.collectibles.length, Object.keys(items).length],
  ];
  const best = profile.heroes.reduce((id, h, i) => h.xp > profile.heroes[id].xp ? i : id, 0);
  let selected = reward?.hero ?? hero ?? best;
  if (!Number.isInteger(selected) || !heroes[selected]) selected = best;
  const total = sum(profile.heroes.map((record) => record.plays));
  const wins = sum(profile.heroes.map((record) => sum(record.wins)));
  dialog(`<section id="honors" aria-labelledby="honorTitle">
    <header><h3 id="honorTitle">${honorsTitle()}</h3>
      <div><span>${text('plays')} <b>${total}</b></span><span>${text('wins')} <b>${wins}</b></span></div>
      <button id="back" class="trim" aria-label="${text('close')}">×</button>
    </header>
    <nav>${tabs.map((tab, i) => `<button data-honor-tab="${tab}" aria-controls="honorPage">
      ${text(tab)} <b>${counts[i].join(' / ')}</b>
      ${reward?.[tab]?.length ? `<em>${text('fresh')}</em>` : ''}
    </button>`).join('')}</nav>
    <div id="honorPage"></div>
  </section>`);
  const panel = document.getElementById('honors');
  const page = panel.querySelector('#honorPage');
  panel.querySelector('#back').onclick = close;
  const buttons = panel.querySelectorAll('[data-honor-tab]');
  function select(tab) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(tab === b.dataset.honorTab));
    if (tab === 'heroes') page.innerHTML = roster(profile, selected);
    if (tab === 'medals') page.innerHTML = achievements(profile, reward?.medals);
    if (tab === 'collectibles') page.innerHTML = armory(profile, reward?.collectibles);
    page.scrollTop = 0;
  }
  for (const b of buttons) b.onclick = () => select(b.dataset.honorTab);
  page.onclick = (e) => {
    const choice = e.target.closest('[data-honor-hero]');
    if (!choice) return;
    selected = Number(choice.dataset.honorHero);
    page.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    choice.setAttribute('aria-pressed', 'true');
    page.querySelector('.honorFeature').innerHTML = heroCard(profile, selected);
  };
  select('heroes');
  buttons[0].focus({ preventScroll: true });
}
