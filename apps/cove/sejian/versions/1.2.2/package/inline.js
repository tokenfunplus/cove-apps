import {
  t,
  languageNames,
  setLanguage,
  applyLanguage,
  count,
  displayName,
  gloss,
} from './locale.js';
import { byName, artFor, decodeSnapshot, ink, measure } from './palette.js';
import { el, button, copyHex, hexButton } from './view.js';

const $ = (id) => document.getElementById(id);
let page = 0,
  selected = 0,
  rows = [],
  snapshotKey,
  chosen = false;

async function copySample(hex) {
  const ok = await copyHex(hex, (value) => {
    const input = el('input');
    input.readOnly = true;
    input.value = value;
    $('card-note').replaceChildren(t('manualCopy'), input);
    input.select();
  });
  if (ok) $('card-note').textContent = t('copied', { hex });
}
function selectTab(index, focus = false) {
  const tabs = Array.from($('card-rows').children);
  selected = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  const sample = rows[page * 3 + index],
    detail = $('sample-detail');
  detail.hidden = false;
  detail.setAttribute('aria-labelledby', tabs[index].id);
  detail.replaceChildren(hexButton(sample, copySample));
  if (sample.reason) detail.append(el('p', '', sample.reason));
  $('card-note').replaceChildren();
  if (focus) tabs[index].focus();
}
function changePage(next) {
  page = next;
  selected = 0;
  render();
  $('card-rows').firstElementChild?.focus();
}
function render() {
  const total = Math.ceil(rows.length / 3);
  const samples = rows.slice(page * 3, page * 3 + 3),
    tray = $('card-rows');
  $('count').textContent = count(rows.length);
  tray.replaceChildren(
    ...samples.map((sample, index) => {
      const { name, hex } = sample,
        label = displayName(name);
      const tab = button('', () => selectTab(index), 'card-sample');
      tab.id = 'swatch-' + (page * 3 + index);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'sample-detail');
      tab.setAttribute('aria-label', [label, gloss(name), hex].filter(Boolean).join(' · '));
      tab.style.setProperty('--sample', hex);
      tab.style.setProperty('--sample-ink', ink(measure(hex)));
      const recorded = byName.get(name);
      if (recorded?.hex.toUpperCase() === hex.toUpperCase()) {
        const art = el('img', 'sheet-art');
        art.src = 'assets/' + artFor(recorded).file + '.webp';
        art.alt = '';
        tab.append(art);
      }
      const names = el('span', 'sheet-names');
      names.style.setProperty('--glyphs', Math.max(1, [...label].length));
      names.append(el('span', 'sheet-chinese', label));
      if (gloss(name)) names.append(el('span', 'sheet-gloss', gloss(name)));
      tab.append(names);
      return tab;
    }),
  );
  $('sample-detail').hidden = !samples.length;
  if (samples.length) selectTab(Math.min(selected, samples.length - 1));
  else tray.append(el('p', 'blank', t('cardEmpty')));
  const pager = $('card-pages');
  pager.replaceChildren();
  if (total > 1) {
    const prev = button(t('prevGroup'), () => changePage(page - 1)),
      next = button(t('nextGroup'), () => changePage(page + 1));
    prev.disabled = page === 0;
    next.disabled = page + 1 >= total;
    pager.append(prev, el('span', 'subtle', page + 1 + ' / ' + total), next);
  }
}
$('card-rows').addEventListener('keydown', (event) => {
  const n = $('card-rows').children.length;
  if (!event.target.closest('[role=tab]')) return;
  const positions = {
    ArrowRight: (selected + 1) % n,
    ArrowLeft: (selected + n - 1) % n,
    Home: 0,
    End: n - 1,
  };
  if (Object.hasOwn(positions, event.key)) {
    event.preventDefault();
    selectTab(positions[event.key], true);
  }
});
applyLanguage();
$('language').addEventListener('change', () => {
  chosen = true;
  setLanguage($('language').value);
  applyLanguage();
  render();
});
function context(ctx) {
  const key = JSON.stringify(ctx.snapshot ?? {});
  if (key !== snapshotKey) {
    snapshotKey = key;
    page = 0;
    selected = 0;
    if (!chosen) {
      const id = ctx.snapshot?.items?.[0]?.detail?.split(' · ').at(-1);
      setLanguage(Object.hasOwn(languageNames, id) ? id : 'en');
      applyLanguage();
    }
    rows = decodeSnapshot(ctx.snapshot);
    render();
  }
  $('open-panel').hidden = !cove.supports('ui.openPanel');
}
$('open-panel').onclick = async () => {
  try {
    const result = await cove.ui.openPanel();
    if (!result.ok) throw Error();
  } catch {
    $('card-note').textContent = t('panelFail');
  }
};
try {
  await cove.ready;
  context(cove.ui.getContext());
  cove.ui.onContextChange(context);
} catch {
  $('card-note').textContent = t('cardFail');
}
