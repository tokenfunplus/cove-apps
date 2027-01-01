import {foeName} from './trial-words.js';
import { t } from './locale.js';
import { Vector3 } from './three.js';
import { dodgeCooldown } from './combat.js';

const $ = (s) => document.querySelector(s);
export function battleDisplay(p, camera, say) {
  const c = p.combat,
    hud = $('#battle'),
    hearts = $('#vitality'),
    rematch = $('#rematch'),
    dodge = $('#dodge');
  const touch = matchMedia('(pointer: coarse)').matches;
  const point = new Vector3();
  const marks = c.enemies.map((e) => {
    const m = document.createElement('div');
    m.className = e.alpha ? 'mark antlers' : 'mark';
    m.append(document.createElement('i'));
    $('#marks').append(m);
    return m;
  });
  const heart =
    '<svg viewBox="0 0 24 23"><path d="M12 21.5 1 10V5l4-3.5h4.2L12 4l2.8-2.5H19L23 5v5Z"/><path d="M3.7 8.2V6L6 4h2.2" fill="none"/></svg>';
  hearts.innerHTML = heart.repeat(c.maxHp);
  hearts.setAttribute('aria-valuemax', c.maxHp);
  let active = false,
    hp = -1,
    near = false,
    flash = 0;
  return () => {
    const den = c.cache?.boss ? c.cache : null;
    if (c.ridingNear && !near)
      say(
        den
          ? 'Tracks ahead. Dismount to investigate.'
          : 'Something stirs in the stone. Dismount to investigate.',
      );
    near = c.ridingNear;
    if (rematch.hidden === c.atAltar) rematch.hidden = !c.atAltar;
    if (c.atAltar) {
      const label = t(den ? 'Challenge again' : 'Wake the guardians again');
      if (rematch.firstElementChild.textContent !== label) rematch.firstElementChild.textContent = label;
    }
    if (c.active !== active) {
      active = c.active;

      document.body.classList.toggle('battling', active);
      if(active && c.cache?.mode)hud.dataset.warden=t(foeName(c.cache));else delete hud.dataset.warden;
      document.body.classList.toggle('hunting', active && !!den);
      if (active && den) say(den.animal);
      else if (active)
        say(
          touch
            ? 'Hold attack to chain strikes. Dodge out of the circle.'
            : 'Hold J to attack. Press K to dodge.',
        );
    }
    for (const ev of c.events) {
      if (den && ev.cache === den.id) {
        if (ev.kind === 'warn' && ev.alpha && ev.pattern?.wild && ev.pattern.late === false) say(den.warning);
        if (ev.kind === 'surge')
          say(
            den.id === 'vesper'
              ? 'A second ring follows. Jump twice.'
              : 'The markings change colour. Watch the next attack.',
          );
        if (ev.kind === 'victory') {
          p.wild.last = den.id;
          say('Field notes · {name}', { name: den.name });
        }
        if (ev.kind === 'revive') say('Back outside the den.');
        if (['wake', 'warn', 'victory', 'revive'].includes(ev.kind)) continue;
      }
      if (ev.kind === 'wake' && ev.alpha && !ev.vault) say('The antlered guardian stirs.');
      if (ev.kind === 'warn' && ev.burst)
        say(
          {
            falls: 'Dodge sideways out of the rush.',
            lake: 'Stay close to the shell or jump the wave.',
            wood: 'Move away from the glowing spores.',
          }[ev.pattern?.kind] || 'Jump or dodge when the frost reaches the edge.',
        );
      if (ev.kind === 'sprout') say('The acorn saved your last heart.');
      if (ev.kind === 'block') say('The torc blocked the blow.');
      if (ev.kind === 'victory')
        say(
          ev.vault === 'guards'
            ? 'The inner gate has opened.'
            : ev.vault === 'boss'
              ? 'The guardian has fallen. Open the chest ahead.'
              : ev.cache === 'kiln'
                ? 'The furnace is quiet. You found the ember ring.'
                : ev.cache
                  ? 'The seal is broken. Open the chest.'
                  : !p.hasDial
                    ? 'A compass glows beneath the arch.'
                    : p.canGlide
                      ? 'The orrery turns again. Ride the wind beneath the arch.'
                      : 'The orrery turns again.',
        );
      if (ev.kind === 'revive')
        say(
          ev.cache === 'kiln'
            ? 'Back on the rim of Eldfell.'
            : ev.cache
              ? 'You are safe again. The guards have returned to the chest.'
              : 'Back at the gate, fully healed.',
        );
    }
    const burn = !active && p.heat?.recovery > 0;
    hud.hidden = !active && !burn;
    hud.classList.toggle('burn', burn);
    if (hud.hidden) return;
    if (hearts.children.length !== c.maxHp) {
      hearts.innerHTML = heart.repeat(c.maxHp);
      hearts.setAttribute('aria-valuemax', c.maxHp);
      hp = -1;
    }
    if (hp !== c.hp) {
      hp = c.hp;
      hearts.setAttribute('aria-valuenow', hp);
      for (let i = 0; i < hearts.children.length; i++)
        hearts.children[i].classList.toggle('empty', i >= hp);
    }
    const strength = c.action === 'down' ? Math.min(1, c.progress * 1.45) : c.flash * 0.61;
    if (strength !== flash) {
      flash = strength;
      $('#wound').style.opacity = flash;
    }
    if (!active) return;
    dodge.style.setProperty('--spent', (c.dodgeWait / dodgeCooldown(p)) * 360 + 'deg');
    dodge.classList.toggle('spent', c.dodgeWait > 0);
    $('#attack').classList.toggle('cutting', c.action === 'attack' && c.progress < 0.64);
    for (const [i, e] of c.enemies.entries()) {
      const m = marks[i];
      m.hidden = (e.beast && e.alpha) || e.frost || !e.hp || e.state === 'sleep';
      if (m.hidden) continue;
      point
        .set(e.x, e.y + (e.beast ? (e.beast === 'jelly' ? 2.52 : 2.08) : e.alpha ? 2.52 : 1.96), e.z)
        .project(camera);
      if (point.z > 1 || point.z < -1 || Math.abs(point.x) > 0.95 || Math.abs(point.y) > 0.94) {
        m.hidden = true;
        continue;
      }
      m.style.transform =
        'translate(' +
        (1 + point.x) * innerWidth * 0.5 +
        'px,' +
        (1 - point.y) * innerHeight * 0.5 +
        'px) translate(-50%,-100%)';
      m.firstChild.style.transform = 'scaleX(' + e.hp / e.maxHp + ')';
      m.classList.toggle(
        'warn',
        e.state === 'cast' || e.cast > 0 || e.state === 'windup' || e.state === 'pounce',
      );
    }
  };
}
