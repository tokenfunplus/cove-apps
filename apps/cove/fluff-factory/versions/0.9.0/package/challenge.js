import { clawTicket } from './claw-ticket.js';
import { language, t } from './i18n.js';
import { capacity } from './shelf.js';

const $ = (id) => document.getElementById(id);
const turns = 5;

export function createChallenge({ record, library, showImage, restart, take, release, resume }) {
  const dialog = $('round'),
    main = $('roundMain'),
    print = $('roundPrint');
  let round,
    improved = false;
  const score = () => round.filter(Boolean).length;
  const finished = () => round?.length === turns;

  function reset() {
    round = null;
    improved = false;
    $('roundSlots').replaceChildren();
    $('roundGuests').querySelector('div').replaceChildren();
    if (dialog.open) dialog.close();
  }

  function start(enabled) {
    reset();
    if (enabled) round = [];
    showSlots($('punches'));
    restart();
  }

  function showSlots(slots) {
    slots.replaceChildren();
    for (let i = 0; i < turns; i++) {
      const slot = document.createElement('span'),
        hit = round?.[i];
      if (hit) {
        slot.className = 'hit';
        slot.append(hit.image.cloneNode());
      } else if (hit === null) {
        slot.className = 'missed';
        slot.textContent = '×';
      } else slot.textContent = String(i + 1);
      slots.append(slot);
    }
  }
  function show() {
    release();
    const end = finished(),
      wins = round ? score() : 0;
    $('roundTitle').textContent = t(
      !end
        ? 'Five-grab challenge'
        : wins === 5
          ? 'Five for five!'
          : wins >= 3
            ? 'Challenge cleared!'
            : wins === 0
              ? 'A full claw of air!'
              : 'So close!'
    );
    $('roundBest').textContent = t(improved ? 'New best · {n} / 5' : 'Best · {n} / 5', { n: record(0) });
    $('roundHint').textContent = !round
      ? t(
          'Catch 3 in 5 grabs. Drag or use the stick to aim. Tap to nudge. Your picks play alongside guests.'
        )
      : end
        ? t('Caught {n} of 5 · Goal 3', { n: wins })
        : t('Finish all 5 grabs to print your ticket and record your score.');
    showSlots($('roundSlots'));
    main.textContent = t(!round ? 'Start challenge' : end ? 'Play another round' : 'Resume');
    $('roundFree').hidden = !round;
    $('roundFree').textContent = t(end ? 'Free play' : 'End challenge');
    print.hidden = !end;
    const guests = $('roundGuests'),
      picks = guests.querySelector('div');
    picks.replaceChildren();
    const { toys } = library();
    if (end && toys.length <= capacity) {
      for (const caught of round) {
        if (!caught || toys.includes(caught.toy)) continue;
        const pick = document.createElement('button'),
          name = document.createElement('span');
        name.textContent = caught.name;
        pick.append(caught.image.cloneNode(), name);
        pick.onclick = () => take(caught.toy);
        picks.append(pick);
      }
    }
    guests.hidden = !picks.childElementCount;
    dialog.showModal();
    dialog.scrollTop = 0;
    main.focus({ preventScroll: true });
  }
  main.onclick = () => {
    if (round && !finished()) dialog.close();
    else start(true);
  };
  $('roundFree').onclick = () => start(false);
  dialog.onclose = () => {
    if (finished()) start(false);
    else resume();
  };
  print.onclick = async () => {
    const current = round;
    if (!finished()) return;
    print.disabled = true;
    try {
      await Promise.all(current.filter(Boolean).map((hit) => hit.image.decode()));
      if (current !== round || !dialog.open) return;
      const art = clawTicket(current, record(0), language);
      showImage(
        art,
        t('Prize ticket'),
        'Fluff-Factory-Claw.png',
        t('Caught {n} of 5 · Goal 3', { n: score() })
      );
    } catch {
      if (current === round)
        $('roundHint').textContent = t('Could not print this card. Close it and try again.');
    } finally {
      print.disabled = false;
    }
  };

  return {
    reset,
    show,
    get active() {
      return Boolean(round);
    },
    get open() {
      return dialog.open;
    },
    get complete() {
      return finished();
    },
    get last() {
      return round?.at(-1);
    },
    finishTurn(prize, portrait) {
      if (!round || finished()) return;
      let hit = null;
      if (prize) {
        const image = new Image();
        image.src = portrait(prize);
        image.alt = prize.name;
        hit = { toy: prize, name: prize.name, image };
      }
      round.push(hit);
      showSlots($('punches'));
      if (finished()) {
        improved = score() > record(0);
        record(score());
        show();
      }
    },
  };
}
