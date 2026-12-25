import { makePattern } from './pattern.js';
import { makeLitter } from './litter.js';
import { personality, t } from './i18n.js';

const $ = (id) => document.getElementById(id);
const colors = ['#ee9074', '#88c5b6', '#e7b050', '#b3a1de', '#e993aa', '#88b2d7'];

// Draw each parcel as a folded paper box with a stitched tag and a cloth bow.
function parcel(i) {
  return `<svg class="parcel" aria-hidden="true" viewBox="0 0 164 152">
    <ellipse fill="#633b2017" cx="84" cy="136" rx="61" ry="8"/>
    <g stroke="#764231" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
      <path fill="currentColor" d="M30 66L133 65V126Q133 135 124 135H39Q30 135 30 127Z"/>
      <path fill="#713b271f" stroke="none" d="M32 72H132V87L32 81Z"/>
      <path stroke="none" fill="#fff4d6" d="M70 68H94V134H70Z"/>
      <path d="M42 82V123H120V82" stroke-width="2" stroke-dasharray="4 6" fill="none" stroke="#fff8e4"/>
      <g class="lid">
        <path fill="#fff0c1" d="M82 47C22 44 37 2 58 17Q74 27 82 47C93 13 125 0 121 28Q119 44 82 47Z"/>
        <path d="M56 27Q69 31 78 45M107 26Q93 31 86 45" fill="none" stroke-width="4" stroke="#e49b61"/>
        <rect x="22" y="44" width="120" height="31" rx="8" fill="currentColor"/>
        <path stroke="none" fill="#fff0c1" d="M67 46H97V74H67Z"/>
        <path stroke="#fff8df" stroke-width="3" d="M32 51H57"/>
      </g>
      <g transform="rotate(-10 84 94)">
        <path d="M83 60Q85 72 74 89" fill="none"/>
        <rect x="62" y="73" width="42" height="46" rx="12" fill="#fffbec"/>
        <path d="M75 89Q76 82 84 83C94 84 95 93 87 97Q82 99 82 102" fill="none" stroke-width="5"/>
        <circle cx="82" cy="110" r="3" fill="#754431" stroke="none"/>
      </g>
    </g>
  </svg><b>${t('Box {number}', { number: '0' + (i + 1) })}</b>`;
}

export function createBoxes(stage, sound) {
  const dialog = $('mystery'),
    grid = $('candidates');
  const reveal = $('reveal'),
    adopt = $('adopt'),
    reroll = $('reroll');
  const field = $('petName'),
    hint = $('unboxHint');
  let batch,
    selected,
    pending,
    portrait,
    seed,
    pattern,
    accept,
    generation = 0;
  function update() {
    const allOpen = [...grid.children].every((b) => b.classList.contains('opened'));
    const picked = selected >= 0;
    reveal.hidden = allOpen;
    reveal.disabled = pending;
    adopt.hidden = !picked && !allOpen;
    adopt.disabled = !picked || pending;
    $('pickName').hidden = !picked;
    hint.textContent = pending
      ? t('Unwrapping…')
      : picked
        ? t('{trait} · Adoption adds a new plush to your toy box.', {
            trait: personality(batch[selected].persona),
          })
        : allOpen
          ? t('Pick one to name and take home.')
          : seed.starter
            ? t('Six surprises from the bunny pattern. Tap a box to unwrap it.')
            : t('One drawing, six personalities. Tap a box to unwrap it.');
  }
  function pick(index) {
    if (selected === index) return;
    selected = index;
    for (const [i, b] of [...grid.children].entries()) b.setAttribute('aria-pressed', i === index);
    field.value = batch[index].nickname ?? batch[index].name;
    sound('poke');
    update();
  }
  function showOne(index) {
    const b = grid.children[index];
    if (b.classList.contains('opened')) return;
    const toy = batch[index];
    portrait ??= stage.portraits(toy, 376);
    const cover = portrait.draw(toy);
    const name = document.createElement('b'),
      type = document.createElement('span');
    name.textContent = toy.name;
    type.textContent = personality(toy.persona);
    cover.setAttribute('aria-hidden', 'true');
    b.replaceChildren(cover, name, type);
    b.removeAttribute('aria-label');
    b.classList.add('opened');
  }
  async function unwrap(index) {
    if (pending) return;
    if (index !== undefined && grid.children[index].classList.contains('opened')) return pick(index);
    const myBatch = generation;
    pending = true;
    update();
    sound('lift');
    try {
      const sequence = index === undefined ? batch.keys() : [index];
      for (const i of sequence) {
        const button = grid.children[i];
        if (button.classList.contains('opened')) continue;
        button.classList.add('opening');
        await new Promise((resolve) =>
          setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 115)
        );
        if (myBatch !== generation) return;
        showOne(i);
        button.classList.remove('opening');
      }
      pending = false;
      if (index !== undefined) pick(index);
      else {
        sound('switch');
        update();
      }
      if (reveal.hidden) {
        portrait?.dispose();
        portrait = null;
      }
    } catch {
      if (myBatch !== generation) return;
      pending = false;
      for (const b of grid.children) b.classList.remove('opening');
      update();
      hint.textContent = t('Could not unwrap this batch. Try a new batch or a wider outline.');
    }
  }
  function mix() {
    generation++;
    dialog.scrollTop = 0;
    selected = -1;
    pending = false;
    batch = makeLitter(seed, pattern);
    grid.replaceChildren();
    for (const i of batch.keys()) {
      const b = document.createElement('button');
      b.style.setProperty('--wrap', colors[i]);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', t('Open box {number}', { number: i + 1 }));
      b.innerHTML = parcel(i);
      b.onclick = () => unwrap(i);
      grid.append(b);
    }
    update();
    sound('switch');
  }
  reveal.onclick = () => unwrap();
  reroll.onclick = mix;
  field.oninput = () => {
    if (selected < 0) return;
    const toy = batch[selected];
    toy.nickname = field.value;
    grid.children[selected].querySelector('b').textContent = toy.nickname.trim() || toy.name;
  };
  adopt.onclick = () => {
    if (pending || selected < 0) return;
    const { nickname, ...toy } = batch[selected];
    toy.name = nickname?.trim() || toy.name;
    const complete = accept;
    dialog.close();
    complete(toy);
  };
  dialog.onclose = () => {
    generation++;
    portrait?.dispose();
    pattern?.geometry.dispose();
    portrait = seed = pattern = batch = accept = null;
    grid.replaceChildren();
    field.value = '';
  };
  return (draft, onAdopt) => {
    pattern = makePattern(draft.strokes);
    seed = draft;
    accept = onAdopt;
    mix();
    dialog.showModal();
  };
}
