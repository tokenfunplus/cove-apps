import { sanctums, connected } from './sanctums.js';
import { chimes, refrain, vaultAction, glyphs } from './vault.js';
import { t } from './locale.js';

const $ = (id) => document.getElementById(id);
const entry = 'M16 2L29 16L16 30L3 16ZM16 5L6 16L16 27L26 16ZM16 9L19 16L16 23L13 16Z';
export function vaultHud(p) {
  const button = $('vaultAction'),
    panel = $('echoes'),
    lord = $('lord'),
    ward = $('torcWard');
  const label = button.querySelector('span');
  const hint = panel.lastElementChild;
  const meter = lord.querySelector('i');
  const notes = panel.firstElementChild;
  notes.innerHTML = refrain
    .map(
      (i) =>
        '<svg viewBox="0 0 32 32" aria-hidden="true" style="color:#' +
        chimes[i].color.toString(16) +
        '"><path d="' +
        glyphs[chimes[i].symbol] +
        '"/></svg>',
    )
    .join('');
  const progress = document.createElement('div');
  progress.id = 'templeProgress';
  panel.prepend(progress);
  return () => {
    const c = p.combat;
    document.body.classList.toggle('underground', p.inVault);
    const a = vaultAction(p);
    button.hidden = !a;
    if (a && (label.textContent !== t(a.label) || button.dataset.index !== String(a.index ?? ''))) {
      button.dataset.act = a.id;
      button.dataset.index = a.index ?? '';
      label.textContent = t(a.label);
      const stone = a.id === 'chime' && chimes[a.index];
      button.querySelector('path').setAttribute('d', stone ? glyphs[stone.symbol] : entry);
      button.style.color = stone ? '#' + stone.color.toString(16) : 'var(--gold)';
    }
    const shrine = p.inVault && sanctums[p.vaultId];
    panel.hidden =
      !p.inVault ||
      p.vault.solved ||
      p.z > (shrine ? -3.4 : -5) ||
      (!shrine && !(p.echo || p.readArch || p.vault.step));
    if (!panel.hidden && shrine) {
      notes.hidden = true;
      progress.hidden = false;
      const state = p.vault.state;
      const missed = state.length > 0 && p.echo && !p.echo.good && p.time - p.echo.time < 1.45;
      const next = t(missed ? 'Return to the last glowing leaf.' : shrine.hint);
      if (hint.textContent !== next) hint.textContent = next;
      panel.classList.toggle('miss', !!missed);
      const pattern = p.vaultId + '/' + state.join('-') + '/' + (a?.index ?? '');
      if (progress.dataset.pattern !== pattern) {
        progress.dataset.pattern = pattern;
        progress.className = p.vaultId;
        const count = p.vaultId === 'wood' ? 9 : state.length;
        const active = connected(state);
        progress.replaceChildren();
        for (let i = 0; i < count; i++) {
          const slot = document.createElement('i');
          const lit =
            p.vaultId === 'falls' ? i < active : p.vaultId === 'lake' ? state[i] === 0 : state.includes(i);
          slot.classList.toggle('lit', lit);
          slot.classList.toggle('at', p.vaultId === 'wood' ? i === state.at(-1) : i === a?.index);
          if (p.vaultId === 'wood') {
            slot.style.gridRow = 3 - Math.floor(i / 3);
            slot.style.gridColumn = (i % 3) + 1;
            if (i === 0 || i === 8) slot.classList.add('end');
          } else {
            const arrow = document.createElement('span');
            arrow.style.transform = 'rotate(' + state[i] * 90 + 'deg)';
            slot.append(arrow);
          }
          progress.append(slot);
        }
      }
    } else if (!panel.hidden) {
      notes.hidden = false;
      progress.hidden = true;
      const error = p.echo && !p.echo.good && p.time - p.echo.time < 1.6;
      const text = t(error ? 'The echo faded. Try again.' : 'Follow the carvings from left to right.');
      if (hint.textContent !== text) hint.textContent = text;
      panel.classList.toggle('miss', !!error);
      for (let i = 0; i < notes.children.length; i++)
        notes.children[i].classList.toggle('lit', i < p.vault.step);
    }
    const chief = c.cache?.boss && c.enemies[2].hp > 0 && !['sleep', 'return'].includes(c.enemies[2].state);
    lord.hidden = !(c.active && (c.vault === 'boss' || chief));
    if (!lord.hidden) {
      const boss = c.enemies[2];
      const title = t(chief ? c.cache.name : (shrine?.keeper ?? 'Hrim, the White Stag'));
      if (lord.firstElementChild.textContent !== title) lord.firstElementChild.textContent = title;
      meter.style.transform = 'scaleX(' + Math.max(0, boss.hp / boss.maxHp) + ')';
      lord.classList.toggle('winter', boss.phase === 2);
      lord.classList.toggle('charging', boss.state === 'cast');
    }
    ward.hidden = !c.active || !c.shield;
  };
}
