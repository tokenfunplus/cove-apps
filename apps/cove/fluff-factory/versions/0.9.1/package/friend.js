import { onLanguage, personality, t } from './i18n.js';

// Each row contains a preferred tool, a hint and two different reactions.
export const tricks = [
  ['poke', 'Wait for the Zzz, then poke me awake.', 'So sleepy…', 'Five more minutes…'],
  ['lift', 'Lift me and wiggle me side to side.', 'Is that a snack?', 'Who hid cookies in my fluff?'],
  ['poke', 'Press my tummy for a whole second.', 'One more hug?', 'No letting go!'],
  [
    'rotate',
    'Spin me all the way around. A few swipes will do.',
    'Clouds taste like cotton.',
    'I saw the other side of a cloud!',
  ],
  ['brush', 'Brush back and forth until I shake.', 'You missed a spot.', 'I like it messy!'],
  ['poke', 'Poke me three times in a row.', 'Make a wish!', 'Half my luck is yours.'],
  ['drop', 'Give me a drop test to start the party.', 'Wide awake!', 'Midnight dance break!'],
  ['brush', 'Brush me, then give me a quick poke.', 'Oh… hi.', 'Can we hold hands now?'],
];

const charms = [
  '<path fill="#ffcf55" d="M29 3A18 18 0 1 0 45 26Q23 36 29 3Z"/><path d="M11 24q3 4 6 0" fill="none"/><path fill="#ffcf55" d="m37 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  '<circle cx="24" cy="24" r="20" fill="#f9bc73"/><path fill="none" stroke="#ffe1a7" d="M10 21q1-9 12-11"/><g fill="#8a4a35" stroke-width="1"><circle cx="27" cy="16" r="3"/><circle cx="16" cy="28" r="3.3"/><circle cx="31" cy="31" r="4"/><circle cx="20" cy="20" r="2"/></g>',
  '<path d="M24 43C-16 18 12-6 24 13 37-6 64 18 24 43Z" fill="#ff8e92"/><path d="M10 21q0-6 6-7" stroke="white" fill="none"/>',
  '<path d="M12 36C-2 36 0 19 10 19C14-3 39 5 37 19C50 20 48 36 38 36Z" fill="#f5fdff"/><path d="M14 27q3 4 6 0m7 0q3 4 6 0" fill="none"/>',
  '<path d="M23 3 7 27h14l-3 18 23-29H27l6-13Z" fill="#ffbc56"/><path d="m37 39 4 4M7 8l6 3M3 15l5 1" fill="none"/>',
  '<path d="M24 3 31 16 46 19 35 29 38 44 24 37 10 44 13 29 2 19 17 16Z" fill="#ffd962"/><path d="M18 23v3m12-3v3m-9 3q3 3 6 0" fill="none"/>',
  '<path fill="#cab1fb" d="M20 32C8 26 0 43 13 44Q24 44 23 33V16L39 13V26C29 22 22 37 33 38Q43 38 42 26V4L20 9Z"/>',
  '<path fill="#ffb0b4" d="M16 14C14-1 34-1 32 14C47 9 51 27 37 29C48 40 30 50 24 37C18 50 0 40 11 29C-3 27 1 9 16 14Z"/><circle fill="#ffdd8b" cx="24" cy="24" r="7"/>',
];
function charm(i) {
  return (
    '<svg viewBox="0 0 48 48" fill="none" stroke="#85482e" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    charms[i] +
    '</svg>'
  );
}

export function burst(el, index, big = false) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const n = big ? 10 : 3;
  const unit = parseFloat(getComputedStyle(el).getPropertyValue('--unit')) || 86;
  el.replaceChildren();
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('i');
    bit.innerHTML = charm(index);
    el.append(bit);
    const left = i % 2 === 0 ? 1 : -1;
    const x = left * (0.32 + Math.random() * 0.57) * unit;
    const y = unit * (0.12 - Math.random() * 0.95);
    const far = x + left * unit * (0.48 + Math.random() * 0.64);
    const rise = y - unit * (0.54 + Math.random() * 0.43);
    const end = index === 1 ? unit * 1.5 : rise - unit * 0.63;
    const move = (a, b, r, s) => 'translate(' + a + 'px,' + b + 'px) rotate(' + r + 'deg) scale(' + s + ')';
    bit.animate(
      [
        { transform: move(x, y, 0, 0.24), opacity: 0 },
        { transform: move(x * 1.2, y - unit * 0.3, 12 * left, 0.9), opacity: 1, offset: 0.18 },
        { transform: move(far, rise, 32 * left, 1.1), opacity: 1, offset: 0.57 },
        { transform: move(far + left * unit * 0.15, end, 75 * left, 0.64), opacity: 0 },
      ],
      { duration: 950 + Math.random() * 470, delay: i * 78, fill: 'both' }
    ).onfinish = () => bit.remove();
  }
}

// Recognize the deliberate gesture, with distances in plush units rather than pixels.
export function createTrick() {
  let taps = 0,
    lastTap = -Infinity,
    brushAt = -Infinity,
    brushLength = 0,
    spin = 0;
  let direction = 0,
    turns = 0,
    drag = 0;
  return {
    holdTime(p, action) {
      return p === 2 && action === 'poke' ? 1000 : 0;
    },
    start(p, action, now, sleeping) {
      direction = turns = drag = 0;
      if (action === 'drop') return p === 6;
      if (action !== 'poke') return false;
      taps = now - lastTap < 950 ? taps + 1 : 1;
      lastTap = now;
      return (p === 0 && sleeping) || (p === 5 && taps === 3) || (p === 7 && now - brushAt < 5000);
    },
    move(p, action, dx, dy, unit, now) {
      if (action === 'brush') {
        if (now - brushAt > 2800) brushLength = 0;
        brushAt = now;
        brushLength += Math.hypot(dx, dy) / unit;
        return p === 4 && brushLength > 3.2;
      }
      if (p === 3 && action === 'rotate') {
        spin += dx * 0.012;
        return Math.abs(spin) >= 2 * Math.PI;
      }
      if (p !== 1 || action !== 'lift') return false;
      drag += dx / unit;
      if (Math.abs(drag) > 0.19) {
        if (direction && direction !== Math.sign(drag)) turns++;
        direction = Math.sign(drag);
        drag = 0;
      }
      return turns >= 2;
    },
  };
}

const $ = (id) => document.getElementById(id);
export function createFriend(stage, getToy, choose, save, sound) {
  const tag = $('trait'),
    quip = $('quip'),
    panel = $('tricks');
  let sleepTimer,
    holdTimer,
    speechTimer,
    sleeping = false,
    player = createTrick(),
    lastLine = -Infinity;
  let action,
    unlocked = false,
    paused = false,
    currentLine;
  const identity = () => getToy().birth?.persona ?? 0;

  function render() {
    const i = identity(),
      toy = getToy();
    tag.querySelector('i').innerHTML = charm(i);
    tag.querySelector('span').textContent = personality(i);
    tag.dataset.known = !!toy.secret;
    tag.title = personality(i) + ' · ' + t('Secret trick');
    tag.setAttribute('aria-label', tag.title);
    tag.hidden = false;
    $('charm').innerHTML = charm(i);
    $('traitName').textContent = personality(i);
    $('trickName').textContent = toy.name;
    $('secretTitle').textContent = t(toy.secret ? 'Trick discovered!' : 'Secret trick');
    $('secretHint').textContent = t(tricks[i][1]);
    $('bathCount').textContent = t('Baths taken · {n}', { n: toy.baths || 0 });
    if (currentLine) quip.textContent = t(currentLine);
  }
  function silence() {
    clearTimeout(speechTimer);
    currentLine = '';
    quip.hidden = true;
    tag.classList.remove('speaking');
  }
  function say(line, duration = 1860) {
    clearTimeout(speechTimer);
    lastLine = performance.now();
    currentLine = line;
    quip.textContent = t(line);
    quip.hidden = false;
    quip.classList.toggle('napping', sleeping);
    tag.classList.toggle('speaking', !sleeping);
    if (duration) speechTimer = setTimeout(silence, duration);
  }
  function rest(fast = false) {
    clearTimeout(sleepTimer);
    if (paused || action || sleeping) return;
    const id = identity();
    sleepTimer = setTimeout(
      () => {
        if (paused || action) return;
        if (id === 6) {
          stage.react('poke', id);
          burst($('charms'), id);
          rest();
          return;
        }
        sleeping = true;
        stage.react('sleep', id);
        say('Zzz…', 0);
      },
      fast ? 850 : id === 0 ? 9500 : id === 6 ? 15500 : 39000
    );
  }
  function reveal() {
    if (unlocked || paused) return;
    unlocked = true;
    const id = identity();
    if (!getToy().secret) {
      getToy().secret = true;
      render();
      save();
    }
    stage.react(id === 0 ? 'wake' : action, id);
    say(tricks[id][3], 2850);
    burst($('charms'), id, true);
    sound('secret');
    player = createTrick();
  }
  function start(kind) {
    if (paused) return;
    clearTimeout(sleepTimer);
    clearTimeout(holdTimer);
    action = kind;
    unlocked = false;
    const id = identity();
    const trigger = player.start(id, kind, performance.now(), sleeping);
    const woke = sleeping;
    sleeping = false;
    if (woke) silence();
    if (trigger) reveal();
    else {
      stage.react(woke ? 'wake' : kind, id);
      const delay = player.holdTime(id, kind);
      if (delay) holdTimer = setTimeout(reveal, delay);
      if (kind !== 'rotate' && performance.now() - lastLine > 4200) {
        say(tricks[id][2]);
        burst($('charms'), id);
      }
    }
  }
  function stop() {
    if (!action) return;
    clearTimeout(holdTimer);
    action = null;
    rest();
  }
  function reset() {
    clearTimeout(holdTimer);
    clearTimeout(sleepTimer);
    silence();
    $('charms').replaceChildren();
    action = null;
    lastLine = -Infinity;
    sleeping = false;
    stage.react('', identity());
    player = createTrick();
    render();
    rest();
  }
  tag.onclick = () => {
    render();
    panel.showModal();
  };
  $('tryTrick').onclick = () => {
    panel.close();
    paused = false;
    const id = identity();
    if (id === 6) {
      $('drop').click();
      return;
    }
    choose(tricks[id][0]);
    rest(id === 0);
  };
  onLanguage(render);
  reset();
  return {
    render,
    reset,
    start,
    stop,
    move(dx, dy) {
      if (!action || paused || unlocked) return;
      if (player.move(identity(), action, dx, dy, stage.unit, performance.now())) reveal();
    },
    pause(value) {
      if (paused === value) return;
      paused = value;
      if (paused) {
        stop();
        clearTimeout(sleepTimer);
        silence();
        $('charms').replaceChildren();
        if (sleeping) stage.react('', identity());
        sleeping = false;
      } else rest();
    },
  };
}
