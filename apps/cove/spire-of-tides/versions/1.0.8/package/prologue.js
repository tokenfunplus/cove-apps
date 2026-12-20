import {setText} from './language-ui.js';

const scenes = [
  {place:'第七夜 · 港外', action:'望向西闸'},
  {place:'西闸 · 守闸人', action:'前往潮塔'},
  {place:'潮塔 · 门前', action:'走进潮塔'}
];

export function mountPrologue(root, enterTower) {
  const screen = root.closest('section');
  const articles = [...root.querySelectorAll('article')];
  const images = [...root.querySelectorAll('img')];
  const next = root.querySelector('#voyage-enter');
  const back = root.querySelector('#story-back');
  const skip = root.querySelector('#story-skip');
  let current = 0;

  function show(index) {
    current = index;
    const scene = scenes[index];
    articles.forEach((article, i) => {
      const selected = i === index;
      article.setAttribute('aria-hidden', String(!selected));
      images[i].hidden = !selected;
      if (!images[i].hasAttribute('src')) images[i].src = 'assets/prologue-' + images[i].dataset.file + '.jpg';
    });
    root.dataset.scene = images[index].dataset.file;
    for (const effect of root.querySelector('.story-art').getAnimations({subtree:true})) {
      effect.currentTime = 0;
      effect.play();
    }
    setText(root.querySelector('#story-place'), scene.place);
    root.querySelector('#story-count').textContent = (index + 1) + ' / ' + scenes.length;
    setText(next, scene.action);
    back.disabled = index === 0;
    skip.hidden = index === scenes.length - 1;
    const title = articles[index].querySelector('h2');
    title.id = 'prologue-title-' + index;
    screen.setAttribute('aria-labelledby', title.id);
    title.focus({preventScroll:true});
  }

  function advance() {
    if (current === scenes.length - 1) return enterTower();
    show(current + 1);
  }
  next.onclick = advance;
  skip.onclick = enterTower;
  back.onclick = () => show(Math.max(0, current - 1));
  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const forward = event.key === 'ArrowRight' || (event.key === 'Enter' && event.target.matches('h2'));
    if (!forward && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.key === 'ArrowLeft' && current > 0) show(current - 1);
    if (forward && (event.key === 'Enter' || current < scenes.length - 1)) advance();
  });
  return () => show(0);
}
