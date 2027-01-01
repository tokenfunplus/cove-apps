import { language, t } from './locale.js';
import { conversation, identity } from './stories.js';

export function createDialog(walker, save, clearInput, seen) {
  const { p } = walker;
  const offer = document.querySelector('#talk');
  const dialog = document.querySelector('#conversation');
  const buttons = [...dialog.querySelectorAll('button')];
  const line = dialog.querySelector('#line');
  let session,
    page,
    previous = null,
    locale = language();
  function prompt() {
    const n = p.speaker ? null : p.neighbor;
    if (previous === n && locale === language()) return;
    locale = language();
    previous = n;
    offer.hidden = !n;
    if (n)
      offer.querySelector('span').textContent = t('Talk to {name}', { name: identity(n.id, n.post).name });
    document.body.classList.toggle('canTalk', !!n);
  }
  function display(next) {
    page = next;
    line.textContent = page.text;
    for (let i = 0; i < 2; i++) {
      const choice = page.choices[i];
      buttons[i].hidden = !choice;
      buttons[i].querySelector('span').textContent = choice?.label || '';
    }
    buttons.find((b) => !b.hidden).focus({ preventScroll: true });
    save();
  }
  function start() {
    if (!walker.startTalk()) return false;
    clearInput();
    session = conversation(p, p.speaker, seen);
    dialog.querySelector('#speaker').textContent = session.name;
    dialog.querySelector('#occupation').textContent = session.job;
    document.body.classList.add('chatting');
    dialog.showModal();
    display(session.opening);
    return true;
  }
  function close() {
    walker.endTalk();
    dialog.close();
    document.body.classList.remove('chatting');
    clearInput();
    document.querySelector('#view').focus({ preventScroll: true });
    save();
  }
  function choose(index) {
    if (index === 2) return close();
    const choice = page.choices[index];
    if (choice) display(session.ask(choice.topic));
  }
  function key(e) {
    if (!dialog.open) return false;
    if (e.code === 'Tab') return true;
    e.preventDefault();
    if (e.repeat) return true;
    const available = buttons.filter((b) => !b.hidden);
    const focus = available.indexOf(document.activeElement);
    switch (e.code) {
      case 'Escape':
        close();
        break;
      case 'Digit1':
      case 'Numpad1':
        choose(0);
        break;
      case 'Digit2':
      case 'Numpad2':
        choose(1);
        break;
      case 'Digit3':
      case 'Numpad3':
        close();
        break;
      case 'KeyW':
      case 'ArrowUp':
        available[(focus + available.length - 1) % available.length].focus();
        break;
      case 'KeyS':
      case 'ArrowDown':
        available[(focus + 1) % available.length].focus();
        break;
      case 'KeyF':
      case 'Enter':
      case 'Space':
        (available[focus] || available[0]).click();
    }
    return true;
  }
  buttons.forEach((b, i) => (b.onclick = () => choose(i)));
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  return { start, prompt, key };
}
