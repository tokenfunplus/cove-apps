import { valleyWind } from './title-wind.js';
import { overture } from './title-audio.js';
import { titleWeather } from './title-weather.js';
import styles from './title-style.js';
import { language, t } from './locale.js';
import { clockText } from './climate.js';

// One painted panorama is shared by the welcome screen and the guide.
const labels = {
  listen: ['Play music', '播放音乐', '音楽を再生'],
  begin: ['Start exploring', '开始探索', '冒険を始める'],
  resume: ['Continue', '继续旅程', 'つづきから'],
  settings: ['Controls & settings', '操作与设置', '操作と設定'],
  back: ['Back', '返回', '戻る'],
  title: ['Title screen', '返回封面', 'タイトルへ'],
  titleLong: ['Return to the title screen', '返回封面并保留当前进度', 'タイトル画面に戻る'],
  move: ['Interact', '互动', '調べる'],
  time: ['Time & weather', '时间与天气', '時刻と天気'],
  look: ['Controls', '操作', '操作方法'],
  options: ['Preferences', '偏好设置', '設定'],
  help: [
    'Approach doors, people and objects to see what you can do.',
    '靠近房门、人物或物品，看看可以做些什么。',
    '扉や人、物に近づくと、できることが表示されます。',
  ],
  day: ['Day ', '第 ', ''],
  end: ['', ' 天', '日目'],
};
function word(key) {
  return labels[key][language() === 'zh' ? 1 : language() === 'ja' ? 2 : 0];
}
const icon = (paths) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
const compass = icon(
  '<circle cx="12" cy="12" r="8.2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M9 15l1.6-5L16 7l-2.6 5.5Z" />',
);
const tune = icon(
  '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
);
const emblem = `<svg class="peakMark" viewBox="0 0 388 222" role="img" aria-label="Vik">
  <defs>
    <linearGradient id="glacierWhite" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#fffdf6"/><stop offset=".67" stop-color="#fff7db"/><stop offset="1" stop-color="#f1cd83"/>
    </linearGradient>
    <linearGradient id="rimGold" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#ffefbe"/><stop offset="1" stop-color="#f5c46c"/>
    </linearGradient>
    <path id="farPine" d="M0 0l4 12H2l5 10H3l6 11H1v4h-2v-4h-8l6-11h-4l5-10h-2Z" />
    <g id="rays">
      <path d="M194 2v21m0 4v3m-9-19 2.5 13m-12-8 5 10m-16-7 10 12m-17-4 12 9m-16-1 11 5m-17 2 9 2"/>
      <path d="M194 5l2 7-2 8-2-8Z" fill="currentColor"/>
    </g>
    <g id="thread">
      <path d="M32 205h99l10-6 15 12 15-12 9 6h3m-76 0h28l9 6 13-12 16 12"/>
      <path d="M27 205l65-1.5L111 205l-19 1.5Zm90 0 5-2.8 5 2.8-5 2.8Z" fill="currentColor"/>
    </g>
  </defs>
  <g stroke="currentColor" stroke-width="1.3">
    <use href="#rays"/><use href="#rays" transform="translate(388 0) scale(-1 1)"/>
    <path d="M45 77h72l15-8 21-24 8 7 23-24 10 8 9-9 32 31 13-9 18 19 11 9h66"/>
  </g>
  <g fill="url(#rimGold)" stroke="none">
    <path d="m44 77 57-1.5 25-7 7 1-12 6 21-9 11-19-2 13 10-8 23-24-6 16-6 5-8 12 16-14 7-10 7 2-8 11-6 11 23-34 32 31-14-6-17-18 9 17-10-7-14 19-13 6 5-11-17 14-7-3-14 7Zm168-17 9-3 17 11 10-17 4 12 7 3 11 10 10 1h-32l-10-6-11 4Zm-15 7 6-11 7 8-7-3Z"/>
    <use href="#farPine" transform="translate(114 50) scale(.73)"/>
    <use href="#farPine" transform="translate(122 57) scale(.53)"/>
    <use href="#farPine" transform="translate(104 62) scale(.40)"/>
    <use href="#farPine" transform="translate(275 51) scale(.73)"/>
    <use href="#farPine" transform="translate(285 59) scale(.5)"/>
    <path d="M83 45l3 10 9 3-9 2-3 10-2-10-9-2 9-3Zm222 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
  </g>
  <g fill="url(#glacierWhite)" stroke="none">
    <path d="M21 88h62l-14 6 32 68 30-68-13-6h46l-17 8-47 96h-8L42 96Zm22 4 11 5 31 66-26-69Z" fill-rule="evenodd"/>
    <path d="M164 88h60l-17 8v80l17 9h-60l17-9V96Zm30 12-5 29 5 34 5-34Z" fill-rule="evenodd"/>
    <path d="M230 88h58l-15 8v33l48-34-13-7h53l-20 8-44 34 44 46 28 11-45-2-51-49v40l15 9h-58l17-9V96Zm25 10v72l4-39Z" fill-rule="evenodd"/>
    <path d="M194 72l5 7-5 6-5-6Z"/>
  </g>
  <path d="M194 114l2 15-2 19-2-19Z" stroke="none" fill="#ffe29b"/>
  <g stroke="currentColor" stroke-width="1.35">
    <use href="#thread"/><use href="#thread" transform="translate(388 0) scale(-1 1)"/>
    <path d="M194 193l10 12-10 12-10-12Z"/>
    <path fill="currentColor" d="m194 199 4 6-4 6-4-6Z"/>
  </g>
</svg>`;

export function titleScreen(root, canvas) {
  const body = document.body;
  const guide = document.getElementById('guide');
  const picker = document.getElementById('language');
  const sound = document.getElementById('soundBtn');
  const get = (selector) => root.querySelector(selector);
  const style = document.createElement('style');
  style.textContent = styles;
  document.head.append(style);

  root.className = 'valleyTitle';
  root.setAttribute('aria-label', 'Vik');
  root.innerHTML = `<div class="drift" aria-hidden="true"></div>
    <div class="trailStart">
      ${emblem}
      <div class="startStatus" role="status"><span data-i18n>Opening the valley…</span><i></i></div>
      <div class="playMenu" hidden>
        <div class="lastCamp">${compass}<b></b></div>
        <button id="startTrip" type="button"><i></i><b></b><i></i></button>
        <button id="coverGuide" type="button">${tune}<b></b></button>
      </div>
    </div>
    <div class="coverTools" hidden>
      <button id="listen" type="button" hidden>${icon('<path d="M9 18V6l11-3v12M9 9l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>')}<span></span></button>
      <label>${icon('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>')}
        <select id="coverLanguage"></select>${icon('<path d="m6 9 6 6 6-6"/>')}</label>
      <button id="coverSound" type="button"></button>
    </div>`;
  for (let i = 0; i < 21; i++) {
    const mote = document.createElement('i');
    mote.style.cssText =
      'left:' +
      ((i * 47) % 99) +
      '%;top:' +
      (31 + ((i * 17) % 74)) +
      '%;animation-delay:-' +
      ((i * 3.7) % 11) +
      's;animation-duration:' +
      (7 + (i % 6)) +
      's';
    get('.drift').append(mote);
  }
  const locale = get('#coverLanguage');
  for (const option of picker.options) locale.append(option.cloneNode(true));
  const wind = valleyWind(root);
  const listen = get('#listen');
  const music = overture(sound, document.getElementById('music'), listen);
  const audio = get('#coverSound');
  audio.append(sound.firstElementChild.cloneNode(true));
  const play = get('#startTrip'),
    more = get('#coverGuide');
  const panel = get('.playMenu'),
    tools = get('.coverTools');
  const info = get('.lastCamp'),
    status = get('.startStatus');
  const returnButton = document.createElement('button');
  returnButton.type = 'button';
  returnButton.id = 'backToTitle';
  returnButton.innerHTML = icon('<path d="M7 20H4V4h13v4M8 4l6 3v15l-6-2Zm9 9h5l-2-2m2 2-2 2"/>') + '<b></b>';
  guide.querySelector('.actions').prepend(returnButton);
  const done = document.createElement('button');
  done.id = 'coverDone';
  done.className = 'primary';
  guide.querySelector('.actions').append(done);
  const keys = guide.querySelector('.keys');
  const addShortcut = (code) => {
    const label = document.createElement('span'),
      key = document.createElement('span');
    key.textContent = code;
    keys.append(label, key);
    return label;
  };
  const interact = addShortcut('F · E'),
    watch = addShortcut('T');
  const note = document.createElement('span');
  guide.querySelector('#touchHelp').append(note);
  const controls = guide.querySelector('.adjustments');
  for (const range of controls.querySelectorAll('input[type=range]')) {
    const output = document.createElement('output');
    output.setAttribute('for', range.id);
    const update = () => (output.textContent = range.value + '%');
    range.after(output);
    range.addEventListener('input', update);
    update();
  }
  let current = null,
    config = null;
  function translate() {
    const c = config?.player.climate;
    locale.value = language();
    locale.setAttribute('aria-label', t('Language'));
    audio.setAttribute('aria-label', sound.title);
    audio.setAttribute('aria-pressed', sound.getAttribute('aria-pressed'));
    audio.title = sound.title;
    listen.querySelector('span').textContent = word('listen');
    play.querySelector('b').textContent = word(current ? 'resume' : 'begin');
    more.querySelector('b').textContent = word('settings');
    info.hidden = !current;
    if (current && c) {
      const label = current.place ? t(current.place) : word('day') + c.day + word('end');
      info.querySelector('b').textContent = label + '  ·  ' + clockText(c.minutes);
    }
    if (inGuide()) guide.setAttribute('aria-label', word('settings'));
    done.textContent = word('back');
    returnButton.title = word('titleLong');
    returnButton.setAttribute('aria-label', returnButton.title);
    returnButton.querySelector('b').textContent = word('title');
    interact.textContent = word('move');
    watch.textContent = word('time');
    note.textContent = word('help');
    keys.dataset.group = note.parentElement.dataset.group = word('look');
    controls.dataset.group = word('options');
    for (const out of controls.querySelectorAll('output'))
      out.textContent = out.previousElementSibling.value + '%';
  }
  const visible = () => body.classList.contains('atTitle');
  const inGuide = () => body.classList.contains('titleGuide');
  function start() {
    if (!visible() || inGuide()) return;
    body.classList.remove('atTitle');
    root.hidden = true;
    wind(false);
    music(false);
    config.play();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      canvas.animate?.([{ opacity: 0.6 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
  }
  function show(record) {
    current = record;
    root.inert = false;
    body.classList.add('atTitle');
    root.hidden = panel.hidden = tools.hidden = false;
    status.hidden = true;
    const scene = titleWeather(config.player.climate);
    for (const surface of [root, guide.querySelector('header')]) {
      surface.style.setProperty('--vik-scenery', 'url(' + scene.picture + ')');
    }
    get('.drift').hidden = scene.cloudy;
    wind(scene);
    music(true, scene);
    translate();
    play.focus({ preventScroll: true });
  }
  function closeGuide() {
    body.classList.remove('titleGuide');
    root.inert = false;
    guide.setAttribute('aria-label', t('Paused'));
    translate();
    more.focus({ preventScroll: true });
  }
  audio.onclick = () => {
    sound.click();
    music(true);
    translate();
    audio.focus({ preventScroll: true });
  };
  locale.onchange = () => {
    picker.value = locale.value;
    picker.dispatchEvent(new Event('change'));
  };
  play.onclick = start;
  more.onclick = () => {
    root.inert = true;
    body.classList.add('titleGuide');
    guide.setAttribute('aria-label', word('settings'));
    config.guide();
  };
  done.onclick = () => guide.querySelector('.close').click();
  returnButton.onclick = () => config.returnHome();
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (!visible() || inGuide() || event.button !== 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      start();
    },
    true,
  );
  window.addEventListener(
    'keydown',
    (event) => {
      if (!visible() || event.altKey || event.ctrlKey || event.metaKey) return;
      if (inGuide()) {
        if (event.code === 'Escape' || event.code === 'Tab') return;
        event.stopImmediatePropagation();
        return;
      }
      if (event.key === 'Tab') {
        const items = [play, more, locale, audio];
        const index = items.indexOf(document.activeElement);
        event.preventDefault();
        items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length].focus();
        return;
      }
      if (
        event.target === locale ||
        (root.contains(event.target) && ['Space', 'Enter'].includes(event.code))
      ) {
        event.stopImmediatePropagation();
        return;
      }
      if (['Space', 'Enter'].includes(event.code)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        start();
      } else if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(event.code)) start();
      else if (event.code === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        more.click();
      } else event.stopImmediatePropagation();
    },
    true,
  );
  return {
    show,
    start,
    closeGuide,
    translate,
    visible,
    ready(options, saved) {
      config = options;
      show(saved);
    },
    error(message) {
      wind(false);
      music(false);
      body.classList.remove('atTitle', 'titleGuide');
      root.inert = false;
      root.classList.add('titleError');
      tools.hidden = panel.hidden = true;
      status.hidden = false;
      status.textContent = message;
    },
  };
}
