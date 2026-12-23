import { bathIcon, createSpray } from './bath-art.js';
import { bathCard } from './bath-card.js';
import { tubArt } from './tub.js';
import { burst } from './friend.js';
import { t, language, onLanguage } from './i18n.js';
import { icon } from './tools.js';

const $ = (id) => document.getElementById(id);
const steps = [
  ['water', 'Water', 'Drag over the fur to get it wet.'],
  ['soap', 'Soap', 'Rub in little circles to make bubbles.'],
  ['rinse', 'Rinse', 'Rinse away the bubbles.'],
  ['dry', 'Dry', 'Sweep the warm air over the fur.'],
  ['brush', 'Brush', 'Brush the fur for a final fluff.'],
];

// Progress counts only contact. First visits earn extra credit, but repeated
// strokes still work on thin or folded shapes with very little visible area.
export class Scrub {
  amount = 0;
  touched = new Set();
  touch(x, y, distance) {
    const key = Math.floor(x * 3) + ',' + Math.floor(y * 3);
    const bonus = this.touched.has(key) ? 0 : 0.18;
    this.touched.add(key);
    this.amount = Math.min(1, this.amount + (Math.min(0.55, distance) + bonus) / 6);
    return this.amount;
  }
}
export function createBath({ stage, toy, start, finish, save, sound, showImage }) {
  const spray = createSpray($('spray'));
  const tray = $('bathTray');
  const progress = $('bathProgress');
  $('tub').insertAdjacentHTML('afterbegin', tubArt);
  const duck = $('duck');
  const duckArt = $('duckArt');
  duck.onclick = () => {
    sound('duck');
    stage.react('celebrate', toy().birth?.persona ?? 0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { x, y, width, height } = duck.getBoundingClientRect();
    spray.bubbles(x + 0.12 * width, y + 0.37 * height, Math.min(1.5, width / 65));
    for (const a of duckArt.getAnimations()) a.cancel();
    duckArt.animate(
      [
        { transform: 'none' },
        { transform: 'scale(1.14,.65)' },
        { transform: 'translateY(-55%) rotate(-17deg)' },
        { transform: 'rotate(9deg)' },
        { transform: 'none' },
      ],
      { duration: 640, easing: 'ease-out' }
    );
  };
  $('bath').querySelector('i').innerHTML = bathIcon('bath');
  const buttons = steps.map(([kind, name], i) => {
    const button = document.createElement('button');
    button.innerHTML = bathIcon(kind) + '<span></span><i>' + icon('check') + '</i>';
    button.dataset.care = kind;
    button.onclick = () => {
      if (i === index) assist();
      else if (i < index) {
        cancel();
        stage.finishWash(i === 0 ? 'dry' : steps[i - 1][0]);
        photos.length = Math.min(photos.length, i);
        begin(i);
      }
    };
    tray.append(button);
    return button;
  });
  let open = false,
    index = 0,
    scrub,
    photos = [],
    advanced,
    auto,
    dragging = false,
    ring = 0;
  let lastSound = 0,
    lastMotion = 0;

  function meter() {
    const value = Math.min(100, Math.floor(100 * scrub.amount));
    progress.setAttribute('aria-valuenow', value);
    progress.firstElementChild.style.width = value + '%';
  }
  function render() {
    if (!open) return;
    const completed = index === steps.length;
    $('toy').setAttribute(
      'aria-label',
      completed ? t('Freshly fluffed!') : t('Stroke the fur or press space to use the selected tool.')
    );
    $('spaName').textContent = t('Bubble bath');
    $('bathReward').hidden = !completed;
    tray.hidden = completed;
    $('bathStep').querySelector('span').textContent = completed
      ? t('Bath No. {n}', { n: toy().baths })
      : index + 1 + ' / 5';
    $('bathStep').querySelector('b').textContent = t(completed ? 'Freshly fluffed!' : steps[index][2]);
    progress.hidden = completed;
    buttons.forEach((b, i) => {
      b.querySelector('span').textContent = t(steps[i][1]);
      b.disabled = i > index;
      b.classList.toggle('finished', i < index);
      b.setAttribute('aria-pressed', i === index);
      b.title = t(steps[i][1]);
    });
    $('spa').dataset.phase = completed ? 'finished' : steps[index][0];
    if (!completed) meter();
  }
  function begin(i) {
    index = i;
    scrub = new Scrub();
    ring = 0;
    render();
  }
  function stop() {
    dragging = false;
    stage.release();
    spray.release();
    clearInterval(auto);
    auto = null;
  }
  function cancel() {
    stop();
    for (const a of duckArt.getAnimations()) a.cancel();
    clearTimeout(advanced);
    advanced = null;
    spray.clear();
  }
  function complete() {
    stop();
    advanced = null;
    if (index < 4) stage.finishWash(steps[index][0]);
    if (index === 0 || index === 1 || index === 4) photos.push(stage.snapshot(true));
    if (index === 4) {
      toy().baths = (toy().baths || 0) + 1;
      save();
      stage.react('celebrate', toy().birth?.persona ?? 0);
      burst($('charms'), 5, true);
      sound('finish');
    } else sound('switch');
    begin(index + 1);
  }
  function contact(x, y, dist, now) {
    if (!open || advanced || index >= steps.length) return;
    const kind = steps[index][0];
    if (!stage.wash(x, y, kind)) {
      spray.release();
      return;
    }
    if (now - lastMotion > 1150) {
      stage.react(kind === 'dry' ? 'dry' : kind === 'brush' ? 'brush' : 'wash', toy().birth?.persona ?? 0);
      lastMotion = now;
    }
    if (now - lastSound > 210) {
      sound(kind);
      lastSound = now;
    }
    spray.stroke(kind, x, y, stage.unit);
    const { x: cx, y: cy } = stage.center;
    scrub.touch((x - cx) / stage.unit, (y - cy) / stage.unit, dist);
    meter();
    if (scrub.amount === 1) advanced = setTimeout(complete, 220);
  }
  function assist() {
    if (advanced || auto || dragging || index >= steps.length) return;
    let remaining = 18;
    auto = setInterval(() => {
      ring += 0.25;
      const [x, y] = stage.washPath(ring);
      contact(x, y, 0.23, performance.now());
      if (!--remaining) stop();
    }, 58);
  }
  function repeat() {
    cancel();
    stage.finishWash('dry');
    photos = [];
    $('charms').replaceChildren();
    begin(0);
    sound('switch');
  }
  function toggle(active) {
    if (open === active) return;
    if (active) start();
    else cancel();
    open = active;
    document.body.classList.toggle('bathing', active);
    for (const id of ['spa', 'bathRoom', 'tub', 'spray', 'bathClose', 'spaName']) $(id).hidden = !active;
    stage.bath(active);
    if (active) {
      repeat();
      $('bathClose').focus({ preventScroll: true });
    } else {
      photos = [];
      finish();
      $('bath').focus({ preventScroll: true });
    }
  }
  $('bath').onclick = () => toggle(true);
  $('bathClose').onclick = $('bathDone').onclick = () => toggle(false);
  $('again').onclick = repeat;
  $('bathPrint').onclick = () => {
    const art = bathCard(toy(), photos, language);
    showImage(art, t('Spa card'), 'Fluff-Factory-Spa.png');
  };
  window.addEventListener('keydown', (e) => {
    if (!open || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') toggle(false);
    if (e.target === $('toy') && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      assist();
    }
  });
  onLanguage(render);
  return {
    get open() {
      return open;
    },
    down(x, y) {
      if (index >= steps.length) {
        stage.react('celebrate', toy().birth?.persona ?? 0);
        return;
      }
      if (advanced) return;
      stop();
      dragging = true;
      contact(x, y, 0.52, performance.now());
    },
    move(x, y, dx, dy) {
      if (!dragging || advanced) return;
      const dist = Math.hypot(dx, dy) / stage.unit;
      const count = Math.max(1, Math.min(10, Math.ceil(dist / 0.12)));
      const now = performance.now();
      for (let i = 1; i <= count; i++) {
        const d = 1 - i / count;
        contact(x - d * dx, y - d * dy, dist / count, now);
      }
    },
    stop,
  };
}
