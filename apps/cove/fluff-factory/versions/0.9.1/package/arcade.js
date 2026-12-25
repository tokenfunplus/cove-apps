import { craneView } from './crane-view.js';
import { createCraneSound } from './crane-sound.js';
import { clawIcon } from './crane-icon.js';
import { capacity, palette } from './shelf.js';
import { makePattern } from './pattern.js';
import { examplePath } from './pen.js';
import { makeLitter } from './litter.js';
import { t, onLanguage } from './i18n.js';
import { createChallenge } from './challenge.js';

const $ = (id) => document.getElementById(id);
const labels = {
  aim: 'Tap a plush or move the stick.',
  swing: 'Let the claw settle.',
  steady: 'Aim for the center of the plush.',
  down: 'Lowering the claw…',
  close: 'Squeezing…',
  up: 'Lifting…',
  return: 'To the chute!',
  release: 'Almost there…',
  settle: 'Almost there…',
};
const guestPatterns = [
  ['cat', 'Peach', 'solid'],
  ['star', 'Butter', 'fade'],
  ['cloud', 'Mint', 'dots'],
  ['bunny', 'Lilac', 'solid'],
  ['bean', 'Biscuit', 'stripes'],
  ['heart', 'Peach', 'dots'],
  ['cat', 'Vanilla', 'patches'],
  ['star', 'Mint', 'fade'],
];

function guestAt(i) {
  const [shape, color, print] = guestPatterns[i];
  const strokes = [examplePath(shape)];
  const pattern = makePattern(strokes);
  try {
    const data = makeLitter({ strokes }, pattern)[0];
    return {
      ...data,
      color: palette.get(color),
      accent: palette.get(color === 'Vanilla' ? 'Biscuit' : 'Vanilla'),
      print,
    };
  } finally {
    pattern.geometry.dispose();
  }
}
const countText = (toy) =>
  t(toy.catches === 1 ? 'Caught once' : 'Caught {n} times', { n: toy.catches || 0 });

export function createArcade({
  library,
  audioContext,
  enter,
  leave,
  save,
  announce,
  claim,
  showImage,
  record,
}) {
  const canvas = $('machineView'),
    stick = $('stick'),
    win = $('jackpot'),
    tray = $('prizes');
  for (const id of ['claw', 'arcadeTitle']) $(id).querySelector('i').innerHTML = clawIcon;
  let open = false,
    view,
    game,
    fx,
    attempts,
    caught,
    top,
    phase,
    cue,
    lastFrame,
    frame = 0,
    settle,
    drag;
  let chosen, selection, guests, extra, prize;
  const keys = new Set();
  let dx = 0,
    dz = 0;
  const challenge = createChallenge({
    library,
    showImage,
    record,
    release() {
      release();
      fx?.motor(0);
    },
    resume() {
      if (open) wake();
    },
    take(toy) {
      close();
      claim(toy);
    },
    restart() {
      attempts = caught = 0;
      try {
        load();
        fx?.play('mix');
      } catch (error) {
        fail(error);
      }
    },
  });
  const playable = () => game && !challenge.complete && (game.phase === 'aim' || game.phase === 'miss');
  const paused = () => document.hidden || tray.open || win.open || challenge.open;
  function audioChanged() {
    fx?.dispose();
    fx = null;
    if (open) {
      const ctx = audioContext();
      if (ctx) fx = createCraneSound(ctx);
    }
  }
  function release() {
    keys.clear();
    dx = dz = 0;
    drag = null;
    stick.style.setProperty('--sx', '0px');
    stick.style.setProperty('--sy', '0px');
  }
  function aimCue() {
    if (game?.phase !== 'aim' || game.overChute) return '';
    return game.swinging ? 'swing' : 'steady';
  }
  function controls() {
    const ready = playable();
    cue = aimCue();
    for (const id of ['shuffle', 'choosePrizes']) {
      $(id).disabled = !ready || challenge.active;
      $(id).hidden = challenge.active;
    }
    $('challenge').disabled = !ready;
    $('punches').hidden = !challenge.active;
    $('arcade').classList.toggle('inRound', challenge.active);
    $('winLabel').textContent = t(challenge.active ? 'Goal 3' : 'Caught');
    $('tryLabel').textContent = t(challenge.active ? 'Grabs left' : 'Tries');
    $('grab').disabled = !ready || game.overChute;
    $('angle').disabled = !game;
    stick.setAttribute('aria-disabled', !ready);
    $('wins').textContent = String(caught).padStart(2, '0');
    $('tries').textContent = String(challenge.active ? 5 - attempts : attempts).padStart(2, '0');
    $('angle').querySelector('span').textContent = t(top ? 'Front view' : 'Top view');
    $('angle').setAttribute('aria-pressed', top);
    $('choosePrizes').querySelector('b').textContent = game ? game.bodies.filter((b) => !b.won).length : '';
    const returningEmpty = (phase === 'release' || phase === 'settle') && !game.returning && !game.result;
    const hint =
      phase === 'won'
        ? t('You got {name}!', { name: prize.name })
        : phase === 'miss' || returningEmpty
          ? game?.slipped
            ? 'It slipped! Aim for the middle.'
            : 'Just missed! Try a little closer.'
          : challenge.active && phase === 'aim' && !cue
            ? 'Drag to aim. Tap to nudge.'
            : labels[cue || phase] || labels.aim;
    $('gameHint').textContent =
      phase === 'aim' && !cue && challenge.last
        ? t('You got {name}!', { name: challenge.last.name })
        : t(hint);
    $('arcade').dataset.phase = phase;
    $('arcade').dataset.aim = cue;
  }
  function refresh() {
    if (!open) return;
    controls();
    if (tray.open) loadLabel();
  }
  function won() {
    prize = game.result.model.data;
    prize.catches = (prize.catches || 0) + 1;
    const { toys } = library();
    const owned = toys.includes(prize);
    if (owned) save();
    caught++;
    if (challenge.active) return;
    const pic = $('trophy').querySelector('img');
    pic.src = view.portrait(prize);
    pic.alt = prize.name;
    $('jackpotName').textContent = t('You got {name}!', { name: prize.name });
    const full = !owned && toys.length > capacity;
    $('wonCount').textContent = full ? t('Your toy box is full.') : countText(prize);
    const clear = game.bodies.every((b) => b.won);
    $('playAgain').textContent = t(clear ? 'Refill' : 'Keep playing');
    $('keepPrize').hidden = full;
    $('keepPrize').textContent = t(owned ? 'Play with me' : 'Take home');
    win.showModal();
    $('playAgain').focus({ preventScroll: true });
  }

  function schedule() {
    if (open && game && !frame && !paused()) frame = requestAnimationFrame(animate);
  }
  function animate(now) {
    frame = 0;
    if (!open || !game || paused()) return;
    const dt = Math.max(0, Math.min(0.16, (now - lastFrame) * 0.001));
    lastFrame = now;
    if (playable()) {
      const x = dx + Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      const z = dz + Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
      if (x || z) {
        if (game.phase === 'miss') game.next();
        if (drag) drag.moved = true;
        const distance = (dt * 3.7) / Math.max(1, Math.hypot(x, z));
        game.aim(game.target.x + x * distance, game.target.z + z * distance);
      }
    }
    game.advance(dt);
    view.render(dt);
    if (game.phase !== phase || cue !== aimCue()) {
      phase = game.phase;
      if (phase === 'won') won();
      if (challenge.active && (phase === 'won' || phase === 'miss')) {
        challenge.finishTurn(phase === 'won' ? prize : null, view.portrait);
        if (phase === 'won' && !challenge.complete) {
          game.next();
          phase = game.phase;
        }
      }
      controls();
    }
    const moving = Math.max(Math.abs(game.x - game.trolley.x), Math.abs(game.z - game.trolley.z)) > 0.004;
    const active = !playable() || moving || dx || dz || keys.size || view.moving;
    if (active) settle = game.time + 0.58;
    const more = game.time < settle || active;
    fx?.motor(more && !paused() ? Math.min(1, game.speed.length() / 4) : 0);
    if (more) schedule();
  }
  function wake(seconds = 0.45) {
    if (!open || !game) return;
    if (!frame) lastFrame = performance.now();
    settle = Math.max(settle, game.time + seconds);
    schedule();
  }
  function load() {
    const toys = [...chosen];
    while ((extra || challenge.active) && toys.length < guestPatterns.length) {
      const i = toys.length - chosen.size;
      toys.push((guests[i] ??= guestAt(i)));
    }
    game = view.load(toys, (kind, amount) => fx?.play(kind, amount));
    if (challenge.active) game.shuffle(true);
    phase = game.phase;
    settle = 0;
    controls();
    view.resize();
    wake(2.05);
    canvas.focus({ preventScroll: true });
  }
  function close() {
    if (!open) return;
    open = false;
    challenge.reset();
    cancelAnimationFrame(frame);
    frame = 0;
    release();
    audioChanged();
    view?.clear();
    game = prize = selection = chosen = guests = null;
    tray.close();
    win.close();
    $('prizeGrid').replaceChildren();
    $('trophy').querySelector('img').removeAttribute('src');
    document.body.classList.remove('playingClaw');
    for (const id of ['arcade', 'arcadeClose', 'arcadeTitle']) $(id).hidden = true;
    leave();
    $('claw').focus({ preventScroll: true });
  }
  function fail(error) {
    console.error('Claw machine failed to load', error);
    close();
    announce(t("Couldn't load the claw machine. Please try again."));
  }
  $('claw').onclick = () => {
    if (open) return;
    open = true;
    enter();
    const { toys, active } = library();
    chosen = new Set([toys[active], ...toys]);
    guests = [];
    extra = chosen.size < guestPatterns.length;
    top = false;
    phase = 'loading';
    caught = attempts = 0;
    audioChanged();
    document.body.classList.add('playingClaw');
    for (const id of ['arcade', 'arcadeClose', 'arcadeTitle', 'loadingToys']) $(id).hidden = false;
    controls();
    $('arcadeClose').focus({ preventScroll: true });
    frame = requestAnimationFrame(() => {
      frame = 0;
      try {
        view ??= craneView(canvas);
        view.look(false);
        load();
        $('loadingToys').hidden = true;
        fx?.play('mix');
      } catch (error) {
        fail(error);
      }
    });
  };
  function leaveMachine() {
    if (challenge.active) {
      challenge.show();
      return;
    }
    close();
  }
  $('arcadeClose').onclick = leaveMachine;
  $('challenge').onclick = () => {
    if (playable()) challenge.show();
  };
  $('angle').onclick = () => {
    top = !top;
    view.look(top);
    fx?.play('tick');
    controls();
    wake();
  };
  $('shuffle').onclick = () => {
    if (!playable() || challenge.active) return;
    release();
    game.shuffle();
    phase = game.phase;
    settle = 0;
    controls();
    fx?.play('mix');
    wake(2.3);
  };
  function grab() {
    if (!playable() || game.overChute) return;
    release();
    if (game.phase === 'miss') game.next();
    if (game.drop()) {
      phase = game.phase;
      attempts++;
      controls();
      wake();
    }
  }
  $('grab').onclick = grab;
  function loadLabel() {
    const count = selection.size;
    const guestsAvailable = count < guestPatterns.length;
    $('guestLabel').hidden = !guestsAvailable;
    const n = guestsAvailable && $('guests').checked ? guestPatterns.length : count;
    $('loadPrizes').disabled = !n;
    $('loadPrizes').textContent = t(n === 1 ? 'Load 1 toy' : 'Load {n} toys', { n });
  }
  $('choosePrizes').onclick = () => {
    if (!playable() || challenge.active) return;
    release();
    fx?.motor(0);
    selection = new Set(chosen);
    $('guests').checked = extra;
    const grid = $('prizeGrid');
    grid.replaceChildren();
    for (const toy of library().toys) {
      const btn = document.createElement('button');
      const image = new Image(),
        name = document.createElement('span'),
        count = document.createElement('small');
      image.alt = '';
      image.src = view.portrait(toy);
      name.textContent = toy.name;
      count.textContent = countText(toy);
      btn.append(image, name, count);
      btn.setAttribute('aria-pressed', selection.has(toy));
      btn.onclick = () => {
        if (selection.has(toy)) selection.delete(toy);
        else selection.add(toy);
        btn.setAttribute('aria-pressed', selection.has(toy));
        fx?.play('tick');
        loadLabel();
      };
      grid.append(btn);
    }
    loadLabel();
    tray.showModal();
  };
  $('guests').onchange = loadLabel;
  $('loadPrizes').onclick = () => {
    chosen = selection;
    extra = $('guests').checked;
    tray.close();
    try {
      load();
      fx?.play('mix');
    } catch (error) {
      fail(error);
    }
  };
  tray.onclose = () => {
    if (open) wake();
  };
  $('playAgain').onclick = () => win.close();
  $('keepPrize').onclick = () => {
    const toy = prize;
    close();
    claim(toy);
  };
  win.onclose = () => {
    if (!open || !game || game.phase !== 'won') return;
    game.next();
    settle = 0;
    phase = game.phase;
    controls();
    wake(2);
    canvas.focus({ preventScroll: true });
  };
  function aim() {
    if (!playable() || paused()) return false;
    if (game.phase === 'miss') game.next();
    wake();
    return true;
  }
  function moveStick(e) {
    const r = stick.getBoundingClientRect();
    const x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2;
    const max = r.width * 0.28,
      len = Math.hypot(x, y);
    dx = x / Math.max(max, len);
    dz = y / Math.max(max, len);
    stick.style.setProperty('--sx', dx * max + 'px');
    stick.style.setProperty('--sy', dz * max + 'px');
    // Slow the inner part of the stick for small adjustments.
    const gain = 0.38 + 0.62 * Math.min(1, len / max);
    dx *= gain;
    dz *= gain;
  }
  for (const el of [stick, canvas]) {
    el.onpointerdown = (e) => {
      if (e.button !== 0 || drag || !aim()) return;
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: game.target.x, b: game.target.z };
      if (el === stick) moveStick(e);
    };
    el.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      if (el === stick) moveStick(e);
      else {
        const x = e.clientX - drag.x,
          y = e.clientY - drag.y;
        if (Math.hypot(x, y) > 4) drag.moved = true;
        if (drag.moved) game.aim(drag.a + x / view.unit, drag.b + y / (view.unit * view.sin));
      }
      wake();
    };
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => {
          if (e.pointerId !== drag?.id) return;
          if (e.type === 'pointerup' && el === canvas && !drag.moved) {
            const p = view.point(e.clientX, e.clientY);
            if (challenge.active) game.nudgeToward(p.x, p.z);
            else game.aim(p.x, p.z);
          } else if (e.type === 'pointerup' && el === stick && !drag.moved) {
            game.aim(game.target.x + 0.16 * dx, game.target.z + 0.16 * dz);
          }
          release();
          wake();
        };
  }
  window.addEventListener('keydown', (e) => {
    if (!open || paused() || e.target === $('language') || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      leaveMachine();
    } else if (['ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if (aim()) {
        canvas.focus({ preventScroll: true });
        if (!keys.has(e.key)) {
          const x = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
          const z = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
          game.aim(game.target.x + x * 0.06, game.target.z + z * 0.06);
        }
        keys.add(e.key);
      }
    } else if ((e.key === ' ' || e.key === 'Enter') && e.target === canvas) {
      e.preventDefault();
      if (!e.repeat) grab();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key));
  window.addEventListener('blur', release);
  new ResizeObserver(() => {
    if (open && game) {
      view.resize();
      wake();
    }
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    if (!open) return;
    release();
    if (document.hidden && game) {
      cancelAnimationFrame(frame);
      frame = 0;
      fx?.motor(0);
    } else wake();
  });
  onLanguage(refresh);
  return {
    get open() {
      return open;
    },
    audioChanged,
  };
}
