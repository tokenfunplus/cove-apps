import { atlas, habitats, missions, modelNotes, simulate } from './climate.js';
import { translator, languages } from './words.js';
import { icon, esc } from './icons.js';

const examples = [
  [0, { height: 500 }],
  [0, { wind: -1 }],
  [2, { height: 300 }],
  [3, { speed: 11 }],
  [4, { speed: 3 }],
  [5, { speed: 8 }],
  [6, { height: 100 }],
  [8, { temp: -4 }],
  [9, { temp: 2, speed: 11, height: 625 }],
  [12, { evaporation: 95 }],
  [14, { evaporation: 95, height: 700, speed: 12 }],
  [12, { humidity: 20, evaporation: 0 }],
];
export function example(index) {
  const [mission, edit] = examples[index];
  const a = missions[mission].start;
  return { a, b: { ...a, ...edit }, pin: true, m: -1, recorded: false };
}
export const groups = [
  [0, 1, 2, 3],
  [4, 5, 6],
  [7, 8],
  [9, 10, 11],
];
const habitatIcon = ['tree', 'fog', 'snow', 'sun'];
const pip = (i) => '<img class="swallow" alt="" src="assets/pip' + i + '.webp">';
export const island = (i) => '<img class="island" alt="" src="assets/island' + i + '.webp">';
export const tabs = ['I', 'II', 'III', 'IV'];
export const headingIcon = {
  settings: 'settings',
  atlas: 'book',
  guide: 'compass',
  hint: 'help',
  pip: 'compass',
  save: 'save',
  replace: 'edit',
  library: 'library',
  deleteBox: 'delete',
  pair: 'compare',
  snapshot: 'share',
  expeditions: 'compass',
  choose: 'view',
};
export const ruler = '<i class="ruler" aria-hidden="true"></i>';
export function counter(value, total) {
  return (
    '<div class="collector"><strong>' +
    value +
    ' / ' +
    total +
    '</strong><div aria-hidden="true">' +
    Array.from({ length: total }, (_, i) => '<i class="' + (i < value ? 'found' : '') + '"></i>').join('') +
    '</div></div>'
  );
}
export function signal(text, pose = 0) {
  return '<div class="signal">' + pip(pose) + '<p>' + text + '</p></div>';
}
// Face angles and sliders share a scale. These are level settings, not audio amplitude.
function dial(key, value) {
  const ticks = Array.from({ length: 41 }, (_, i) => {
    const angle = i * 2.8 - 56;
    const big = i % 4 === 0;
    return (
      '<path transform="rotate(' +
      angle +
      ' 100 98)" d="M100 13v' +
      (big ? 10 : 5) +
      '" stroke="' +
      (i > 32 ? '#a74323' : '#624020') +
      '" stroke-width="' +
      (big ? 1.8 : 1) +
      '"/>'
    );
  }).join('');
  return `<svg class="dial" aria-hidden="true" viewBox="0 0 200 91">
  <path d="M25 53A88 88 0 0 1 175 53" fill="none" stroke="#97632e"/>
  ${ticks}
  <text x="36" y="67">0</text><text x="100" y="37">50</text><text x="164" y="67">100</text>
  <path d="M45 74H82M118 74H155" stroke="#a17a40" fill="none"/>
  ${key === 'music' ? '<path d="M91 64V49l17-3v15M91 49l17-3" fill="none" stroke="#533d28" stroke-width="2.6"/><ellipse cx="87.5" cy="64" rx="4.8" ry="3.8" fill="#533d28"/><ellipse cx="104.4" cy="61" rx="4.8" ry="3.8" fill="#533d28"/>' : '<path d="M84 56h7l4-7 4 16 4-21 4 12h10" fill="none" stroke="#533d28" stroke-width="2.2"/>'}
  <path class="needle" style="transform:rotate(${value * 1.12 - 56}deg)" d="M98 96L100 12L102 96Z" fill="#c13d1e" stroke="#823411" stroke-width=".6"/>
  <circle cx="100" cy="92" r="11.5" fill="#513321"/><circle cx="100" cy="92" r="9" fill="#c68b46"/><circle cx="100" cy="92" r="5" fill="#ffdf9f"/>
 </svg>`;
}
export function settingsPanel(prefs, systemMotion) {
  const tr = translator(prefs.lang);
  const soundSlider = (key) => `<label class="channel">
   <span class="port">${dial(key, prefs[key])}</span>
   <span class="volume"><strong>${tr(key)}</strong><output>${prefs[key]}%</output></span>
   <input aria-label="${tr(key)}" type="range" data-pref="${key}" min="0" max="100" value="${prefs[key]}" aria-valuetext="${prefs[key]}%" style="--fill:${prefs[key]}%">
 </label>`;
  const toggle = (
    key,
    glyph,
  ) => `<label class="lever">${icon(glyph)}<span>${tr(key)}${key === 'reduce' && systemMotion ? '<small>' + tr('systemMotion') + '</small>' : ''}</span>
  <input type="checkbox" role="switch" id="${key}" data-pref="${key}" ${prefs[key] || (key === 'reduce' && systemMotion) ? 'checked' : ''} ${key === 'reduce' && systemMotion ? 'disabled' : ''}></label>`;
  return `<div class="preferences">
   <div class="tongue">${pip(0)}<div><strong>${tr('language')}</strong><div class="languages" role="group" aria-label="${tr('language')}">${Object.entries(
     languages,
   )
     .map(
       ([code, label]) =>
         `<button lang="${code}" type="button" data-lang="${code}" aria-pressed="${code === prefs.lang}">${label}</button>`,
     )
     .join('')}</div></div></div>
   <section class="mixer" aria-label="${tr('audio')}">
    <div class="mixer-head"><strong><i aria-hidden="true"></i>${tr('audio')}</strong>${toggle('mute', 'mute')}</div>
    <div class="channels">${soundSlider('music')}${soundSlider('fx')}</div>
   </section>
   <div class="access">${toggle('reduce', 'orbit')}${toggle('big', 'type')}</div>
 </div>`;
}
export function tune(el) {
  const channel = el.closest('.channel');
  const value = el.value + '%';
  el.setAttribute('aria-valuetext', value);
  el.style.setProperty('--fill', value);
  channel.querySelector('output').textContent = value;
  channel.querySelector('.needle').style.transform = 'rotate(' + (el.valueAsNumber * 1.12 - 56) + 'deg)';
}
export function conditions(c, lang, small = false) {
  const tr = translator(lang);
  const v = [
    ['wind', tr(c.wind === 1 ? 'east' : 'west') + ' ' + c.speed + ' m/s'],
    ['mountain', c.height + ' m'],
    ['drop', c.humidity + '%'],
    ['temp', c.temp + ' °C'],
  ];
  const keys = ['wind', 'height', 'humidity', 'temp'];
  return (
    '<div class="stamp">' +
    v
      .slice(0, small ? 2 : 4)
      .map(
        ([glyph, n], i) =>
          '<span title="' +
          tr(keys[i]) +
          '">' +
          icon(glyph) +
          '<span class="sr">' +
          tr(keys[i]) +
          ' </span>' +
          n +
          '</span>',
      )
      .join('') +
    '</div>'
  );
}
export function stations(c, lang) {
  const r = simulate(c),
    h = habitats[c.habitat],
    tr = translator(lang);
  return (
    '<div class="stations">' +
    ['west', 'east']
      .map((s) => {
        const wet = r[s],
          type = wet.snow ? 'snow' : 'rain',
          mark = wet.snow ? 'snow' : wet.rain ? 'rain' : wet.fog ? 'fog' : wet.cloud ? 'cloud' : 'sun';
        return (
          '<div>' +
          icon(mark) +
          '<span>' +
          h[s](lang) +
          '<strong><span class="sr">' +
          tr(type) +
          ' </span>' +
          wet[type].toFixed(1) +
          ' <small>mm</small></strong></span></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
export function specimen(c, lang) {
  return `<figure class="sample"><div class="specimen">${island(c.habitat)}</div><figcaption><span class="place-id">${icon(habitatIcon[c.habitat])}${habitats[c.habitat].name(lang)}</span>${conditions(c, lang)}${stations(c, lang)}</figcaption></figure>`;
}
export function nameLabel(c, lang, title) {
  const tr = translator(lang);
  return (
    specimen(c, lang) +
    `<div class="tag-field">${pip(1)}<label for="title" class="name"><span>${tr('name')}<small id="name-limit">${title.length} / 80</small></span><input type="text" id="title" maxlength="80" autocomplete="off" aria-describedby="saveError name-limit" value="${esc(title)}"></label></div>
 <p id="saveError" role="alert"></p>`
  );
}
export function dossier(row, lang) {
  return `<span class="picture">${island(row.state.b.habitat)}</span><span class="file-info"><b>${esc(row.title)}</b>
 <small>${habitats[row.state.b.habitat].name(lang)} · ${new Date(row.created).toLocaleDateString(lang)}</small>
 ${conditions(row.state.b, lang, true)}</span>`;
}
export function archivePage(chapter, lang, progress, fresh) {
  const tr = translator(lang),
    place = habitats[chapter];
  const complete = (i) => progress.has('note' + i);
  const count = (i) => groups[i].filter(complete).length;
  const index = habitats
    .map(
      (h, i) =>
        `<button data-act="chapter" data-index="${i}" type="button" aria-pressed="${i === chapter}"><span class="roman">${tabs[i]}</span>${h.name(lang)}</button>`,
    )
    .join('');
  const list = groups[chapter]
    .map((i) => {
      const note = atlas[i],
        trial = example(i);
      return `<details name="folio" ${fresh.includes(i) ? 'open' : ''} class="${complete(i) ? 'collected' : ''}">
    <summary><span class="badge">${icon(note.icon)}</span><span class="entry-title"><small>${String(i + 1).padStart(2, '0')}</small>${note.title(lang)}</span>
     <span class="note-status">${complete(i) ? icon('check') : ''}<span class="sr">${tr(complete(i) ? 'observed' : 'unseen')}</span></span>${icon('plus')}</summary>
    <div class="entry"><p>${note.body(lang)}</p>
    <div class="trial-line">${conditions(trial.b, lang, true)}<button type="button" data-act="example" data-index="${i}" title="${tr('openTrial')}">${tr('openTrial')}${icon('east')}</button></div></div>
   </details>`;
    })
    .join('');
  return `<div role="group" aria-label="${tr('atlas')}" class="indexes">${index}</div>
 <div class="spread">
 <div class="leaf"><div class="chapter-name"><b>${place.name(lang)}</b><span>${count(chapter)} / ${groups[chapter].length}</span></div>
 <div class="specimen">${island(chapter)}</div>
 <div class="sites-row">${place.west(lang)}${ruler}${place.east(lang)}</div>
 ${signal(tr('field'), 2)}</div>
 <div class="entries">${list}</div></div>`;
}
export function guidePage(c, lang, main, hint, hasWorld) {
  const tr = translator(lang);
  const card = (symbol, name, message) =>
    '<section class="topic"><span class="badge">' +
    icon(symbol) +
    '</span><div><h3>' +
    tr(name) +
    '</h3><p>' +
    message +
    '</p></div></section>';
  return `<div class="brief">
  <div class="brief-top"><div class="specimen">${island(c.habitat)}</div><div class="brief-text">
   <strong class="place-id">${habitats[c.habitat].name(lang)}</strong>
   ${conditions(c, lang, true)}${signal(main, hint ? 2 : 0)}
  </div></div>
  ${hint ? stations(c, lang) : (hasWorld ? card('orbit', 'view', tr('move')) : card('wind', 'section', tr('sectionHelp'))) + card('section', 'model', modelNotes(lang))}
 </div>`;
}
