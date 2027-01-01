import { packedFood } from './provisions-ui.js';
import { letterName, postHint, postArt, album } from './wander.js';
import { pick } from './wander-words.js';
import {trialItems} from './trial-words.js';
import { techniqueText } from './arts.js';
import { looks, slot } from './wardrobe.js';
import { t, language } from './locale.js';
import { carried, equip } from './treasures.js';
import { relicArt } from './relic-art.js';
import { safeStop } from './camp.js';

const $ = (s) => document.querySelector(s);
const items = {
  sounder: ['Sounding lead', 'Dive and surface 40% faster on a sea dragon.'],
  tideglass: ['Sea glass', 'See farther through the haze underwater.'],
  purse: ['Merchant’s purse', 'Double the coins earned on the trail and for delivering mail.'],
  ...trialItems,
  sash: ['Mist sash', 'With the golden feather, descend 40% more slowly while gliding.'],
  pearl: ['Tide pearl', 'Walk on the surface of Lake Vik. Return to shore before unequipping.'],
  acorn: ['Golden acorn', 'Survive one fatal hit per battle with one heart left.'],
  soles: [
    'Basalt soles',
    'Walk across lava without losing hearts. Cross the lake inside Eldfell to reach the ruins.',
  ],
  ember: ['Ember ring', 'Recover one heart for each fallen stone guardian.'],
  ...looks,
  torc: ['Frost torc', 'Blocks the first hit of each battle.'],
  feather: ['Golden feather'],
  dial: ['Star compass'],
  boots: ['Fleet boots', 'Sprint 35% faster on foot.'],
  brooch: ['Hare brooch', 'Jump higher on foot to clear fences and boulders.'],
  shell: ['Tide shell', 'The boat moves 50% faster in open water. It slows near the dock.'],
  heart: ['Ruby pendant', 'Carry two extra hearts into battle.'],
  lantern: ['Firefly lamp', 'Follow the fireflies to unopened chests nearby.'],
  horn: ['Wind horn', 'With the golden feather, press V to call an updraft. Ready again after 18 seconds.'],
  clasp: ['Sapphire wolf clasp', 'Shorten dodge cooldown by 35% in battle.'],
  spur: ['Gilded spurs', 'Sprint 20% faster while riding.'],
};

export function label(id) {
  return t(items[id][0]);
}
export function description(id) {
  const touch = matchMedia('(pointer: coarse)').matches;
  if (slot(id)) return techniqueText(id, t, touch);
  if (id === 'feather')
    return t(
      touch
        ? 'Tap jump, then tap it again in midair to glide. Release the stick to rise on the wind.'
        : 'Press Space to jump, then Space again in midair to glide. Let go of the movement keys to rise on the wind.',
    );
  if (id === 'dial')
    return t(
      touch
        ? 'Open the map. Tap a visited place or a flag, then tap Travel.'
        : 'Open the map with M. Select a visited place or a flag and choose Travel.',
    );
  if (id === 'horn' && touch)
    return t('With the golden feather, tap the horn to call an updraft every 18 seconds.');
  return t(items[id][1]);
}

const packArt = `<svg viewBox="0 0 120 120" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="60" cy="104" rx="40" ry="6" fill="#382a1e33" stroke="none"/>
<g stroke="#4a2920" stroke-width="2.6" fill="#ad4b26">
<path d="M42 34v-9Q43 9 60 9t18 16v9h-8v-9q0-9-10-9t-10 9v9Z" fill="#743520"/>
<path d="M29 60Q8 50 9 69l1 19q1 7 21 6m60-34q21-10 20 9l-1 19q-1 7-21 6"/>
<path d="m10 69 15 3m70 0 15-3" fill="none"/>
<path d="M21 51Q19 23 60 23t39 28v42Q98 105 60 105T21 93Z" fill="#924322"/>
<path d="M25 55h70v33H25Z" fill="#c9622f" stroke="none"/>
<path d="M22 90q32 8 76 0v4q0 11-38 11T22 94Z" fill="#61311f"/>
<path d="M18 49Q8 20 60 21t42 28L90 67Q60 77 30 67Z" fill="#e0823a"/>
<path d="M22 38q5-18 55-14l16 5-40 3-28 11Z" stroke="none" fill="#ffbf64"/>
<path d="m26 54 8 9q26 8 52 0l8-9" stroke="#ffcb75" fill="none" stroke-width="1.2" stroke-dasharray="3 3"/>
<path d="M37 21h10l-1 61-5 6-5-6Zm36 0h10l1 61-5 6-5-6Z" fill="#783822"/>
<g fill="#ffcd6a"><path d="M33 55h16v14H33Zm38 0h16v14H71Z"/><path d="M60 33 71 46 60 59 49 46Z"/><path d="m60 40 5 6-5 6-5-6Z" fill="#82e4ba" stroke-width="1.6"/></g>
<path d="M38 61h6m32 0h6" stroke-width="4"/></g></svg>`;

export function backpack(p, camp, restore, guide) {
  const tray = $('#satchel'),
    track = $('#trackLetter'),
    button = $('#equip'),
    status = $('#progress'),
    manual = $('#manual');
  let selected = '',
    question = '',
    busy = false;
  let page = -1;
  function showTracking() {
    track.hidden = selected !== 'mail' || page >= 0 || p.post.to < 0;
    if (track.hidden) return;
    const active = guide.trackingLetter;
    track.setAttribute('aria-pressed', String(active));
    track.querySelector('span').textContent = active
      ? pick('Stop tracking', '取消追踪', '追跡をやめる')
      : pick('Track letter', '追踪信件', '手紙を追跡');
  }
  track.onclick = () => {
    guide.toggleLetter();
    showTracking();
  };
  function render(id, focus = false) {
    page = -1;
    const all = carried(p);
    if (p.post && (p.post.to >= 0 || p.post.total)) all.push('mail');
    const art = (key) => (key === 'mail' ? postArt(p.post) : relicArt(key));
    const title = (key) => (key === 'mail' ? letterName(p.post) : label(key));
    selected = all.includes(id) ? id : all.at(-1);
    $('#bagCount').textContent = t(all.length === 1 ? '1 item' : '{n} items', { n: all.length });
    packedFood($('#bagCount'), p);
    const on = p.equipped.includes(selected);
    const passive = selected === 'feather' || selected === 'dial';
    const oldFocus = tray.contains(document.activeElement);
    const slots = [];
    const capacity =
      all.length > 18 ? Math.max(21, all.length) : all.length > 15 ? 18 : all.length > 10 ? 15 : 10;
    for (let i = 0; i < capacity; i++) {
      const key = all[i];
      const el = document.createElement(key ? 'button' : 'div');
      if (key) {
        const active = p.equipped.includes(key) || key === 'feather' || key === 'dial';
        el.className = 'cell';
        el.dataset.item = key;
        el.title = title(key);
        el.setAttribute('aria-label', el.title + (active ? ' · ' + t('Equipped') : ''));
        el.setAttribute('aria-pressed', key === selected);
        el.innerHTML = art(key);
        el.classList.toggle('worn', active);
        el.onclick = () => render(key, true);
      } else el.className = 'cell empty';
      slots.push(el);
    }
    tray.replaceChildren(...slots);
    tray.classList.toggle('packed', slots.length > 15);
    if (focus || oldFocus) tray.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    $('#itemArt').innerHTML = selected ? art(selected) : packArt;
    $('#itemName').textContent = selected ? title(selected) : t('Keep exploring');
    $('#itemDetails').textContent = selected
      ? selected === 'mail'
        ? postHint(p)
        : description(selected)
      : t('Anything you find on your travels will go here.');
    if (slot(selected)) $('#itemDetails').append(' ', t('Change your look in the Wardrobe.'));
    if (selected === 'feather') {
      $('#itemDetails').append(
        ' ',
        t('Leave the controls idle in the valley currents to follow the wind. Steer to leave.'),
      );
    }
    button.hidden = !selected;
    button.disabled = passive || p.combat.active || (p.treading && selected === 'pearl');
    button.textContent = t(
      passive
        ? 'Always active'
        : p.combat.active
          ? 'Finish the battle to change gear.'
          : on
            ? 'Unequip'
            : 'Equip',
    );
    if (selected === 'mail') {
      button.hidden = !p.post.stamps;
      button.disabled = false;
      button.textContent = pick('View postmarks', '翻阅邮戳簿', '消印を見る');
    }
    showTracking();
    button.classList.toggle('inactive', !on && !passive && track.hidden);
  }
  function notes(message) {
    const s = camp.slots[1];
    status.textContent = t(
      message || (!camp.ready ? 'Saving unavailable' : safeStop(p) ? 'Progress autosaves' : 'Last safe stop'),
    );
    manual.textContent = !camp.ready
      ? t('Allow storage to keep progress on this device.')
      : !s
        ? t('No manual save yet')
        : t('Manual save') +
          ' · ' +
          t(s.place || 'Vik Valley') +
          ' · ' +
          new Date(s.savedAt).toLocaleString(language(), {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
    $('#saveGame').disabled = busy || !camp.ready;
    $('#loadGame').disabled = busy || !s;
  }
  function ask(which = '') {
    question = which;
    $('#confirmSave').hidden = !which;
    $('#saveActions').hidden = !!which;
    if (which) {
      notes(which === 'load' ? 'Load this save? Later progress will be lost.' : 'Overwrite the manual save?');
      $('#acceptSave').textContent = t(which === 'load' ? 'Load' : 'Overwrite');
      $('#cancelSave').focus();
    } else notes();
  }
  async function write() {
    ask();
    busy = true;
    notes('Saving…');
    const ok = await camp.write(1);
    busy = false;
    notes(ok ? 'Game saved' : 'Could not save this stop.');
    $('#saveGame').focus({ preventScroll: true });
  }
  button.onclick = () => {
    if (selected === 'mail') {
      const pages = album(p.post);
      if (++page >= pages.length) return render(selected);
      showTracking();
      $('#itemName').textContent = pages[page].title;
      $('#itemDetails').textContent = pages[page].text;
      $('#itemArt').innerHTML = postArt({ ...p.post, to: -1 });
      button.textContent =
        page === pages.length - 1 ? pick('Back', '返回', '戻る') : pick('Next stamp', '下一枚', '次の消印');
      return;
    }
    if (equip(p, selected)) {
      render(selected);
      camp.write();
    }
  };
  $('#saveGame').onclick = () => (camp.slots[1] ? ask('save') : write());
  $('#loadGame').onclick = () => ask('load');
  $('#cancelSave').onclick = () => {
    ask();
    $('#saveGame').focus();
  };
  $('#acceptSave').onclick = () => {
    if (question === 'save') write();
    else if (question === 'load') {
      ask();
      selected = '';
      restore(camp.slots[1]);
    }
  };
  return (recent) => {
    render(recent || selected);
    ask();
  };
}
