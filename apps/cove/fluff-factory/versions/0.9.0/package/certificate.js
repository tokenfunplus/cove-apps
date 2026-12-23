import { birthArt } from './birth-art.js';
import { canExportPng, exportPng } from './host.js';
import { language, t } from './i18n.js';

const $ = (id) => document.getElementById(id);
const saveTip = '1200 × 1600 · 3:4 portrait';
const manual = 'Press and hold or right-click the card to save it.';

export function createCertificate(stage) {
  const dialog = $('certificate'),
    img = $('certificateImage'),
    owner = $('owner');
  const save = $('saveCard'),
    hint = $('cardHint');
  const languages = [...dialog.querySelectorAll('[data-lang]')];
  const swatches = [...dialog.querySelectorAll('[data-paper]')];
  let toy, portrait, art, timer;
  let theme = 'peach',
    lang;
  function paint() {
    clearTimeout(timer);
    if (!portrait) return;
    art = birthArt(toy, portrait, { theme, lang, owner: owner.value });
    img.src = art.toDataURL('image/png');
    img.alt = toy.name + ' · ' + toy.birth.serial + ' · ' + toy.birth.day;
    for (const b of languages) b.setAttribute('aria-pressed', b.dataset.lang === lang);
    for (const b of swatches) b.setAttribute('aria-pressed', b.dataset.paper === theme);
    hint.textContent = t(canExportPng() ? saveTip : manual);
    save.disabled = false;
  }
  for (const b of languages)
    b.onclick = () => {
      lang = b.dataset.lang;
      paint();
    };
  for (const b of swatches)
    b.onclick = () => {
      theme = b.dataset.paper;
      paint();
    };
  owner.oninput = () => {
    clearTimeout(timer);
    save.disabled = true;
    timer = setTimeout(paint, 130);
  };
  save.onclick = async () => {
    if (!art) return;
    save.disabled = true;
    const target = art;
    try {
      const done = await exportPng(target, 'Fluff-Factory-' + toy.birth.serial + '.png');
      if (art === target) hint.textContent = t(done ? 'Download started' : manual);
    } catch {
      if (art === target) hint.textContent = t(manual);
    } finally {
      if (art === target) save.disabled = false;
    }
  };
  dialog.onclose = () => {
    clearTimeout(timer);
    img.removeAttribute('src');
    owner.value = '';
    portrait = art = toy = null;
  };
  return (settings) => {
    toy = settings;
    lang = language;
    save.hidden = !canExportPng();
    save.disabled = true;
    hint.textContent = t('Printing your card…');
    dialog.showModal();
    dialog.scrollTop = 0;
    // Wait for the embedded display face even on a cold first launch.
    document.fonts.ready.then(() => {
      if (!dialog.open || toy !== settings) return;
      let session;
      try {
        session = stage.portraits(toy, 1080);
        portrait = session.draw(toy);
        paint();
      } catch {
        hint.textContent = t('Could not print this card. Close it and try again.');
      } finally {
        session?.dispose();
      }
    });
  };
}
