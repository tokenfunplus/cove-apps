import {bellLabels, ferryStop, passageLog} from './ferry-log.js';
import {setText} from './language-ui.js';

const passageArt = ['red-buoy','sandbar','channel','closed-gate','open-gate','west-pier'];
const imagePath = shot => 'assets/passage-' + shot + '.webp';

export function mountBellPassage(dialog, ring) {
  const title = dialog.querySelector('#passage-place');
  const report = dialog.querySelector('#passage-report');
  const next = dialog.querySelector('#passage-next');
  const skip = dialog.querySelector('#passage-skip');
  const art = dialog.querySelector('.passage-art');
  const track = dialog.querySelector('.passage-track');
  let bell, ending, returnLabel, returnFocus, stopCue;

  function paint() {
    const gate = bell === 5 && !ending;
    const shot = passageArt[ending ? 5 : bell - 1];
    const frame = new Image();
    frame.alt = '';
    frame.width = 960;
    frame.height = 540;
    frame.src = imagePath(shot);
    art.replaceChildren(frame);
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const previous = new Image();
      previous.alt = ''; previous.className = 'passage-departure';
      previous.src = bell === 1 ? 'assets/prologue-reef.jpg' : imagePath(passageArt[ending ? 4 : bell - 2]);
      art.append(previous);
      frame.decode().then(() => {
        if (frame.isConnected) previous.classList.add('cast-off');
      }).catch(() => previous.remove());
    }
    dialog.dataset.shot = shot;
    setText(dialog.querySelector('#passage-bell'),bellLabels[bell]);
    dialog.querySelector('#passage-floor').textContent = (bell * 10) + 'F';
    setText(title, gate ? '西闸开了' : ferryStop(bell));
    setText(report, gate ? '第五声钟落下。阿汀两手扳动闸轮，木闸缓缓打开。等在闸外的渡船收起桨，顺着潮水穿了过去。' : passageLog(bell));
    track.style.setProperty('--from', (ending ? 90 : (bell - 1) * 20) + '%');
    track.style.setProperty('--to', (gate ? 90 : bell * 20) + '%');
    [...track.querySelectorAll('i')].forEach((stop,index) => {
      stop.classList.toggle('passed',index <= (gate ? 4 : bell));
    });
    setText(next,gate ? '随船靠岸' : returnLabel);
    if(gate) setText(skip,returnLabel==='返回航迹'?'返回航迹':'直达次日');
    skip.hidden = !gate;
    if (gate) { const landing = new Image(); landing.src = imagePath(passageArt[5]); }
    dialog.querySelector('.passage-scroll').scrollTop = 0;
    title.focus({preventScroll:true});
    for (const effect of track.getAnimations({subtree:true})) {
      effect.currentTime = 0;
      effect.play();
    }
  }
  function close() {
    if (!dialog.open) return;
    stopCue?.(); stopCue = null;
    dialog.close();
    returnFocus?.focus({preventScroll:true});
  }
  function advance() {
    if (bell === 5 && !ending) { ending = true; paint(); }
    else close();
  }
  next.onclick = advance;
  skip.onclick = close;
  dialog.addEventListener('cancel',event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown',event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) (event.target === skip ? close : advance)();
    }
  });
  return {
    get active() { return dialog.open; },
    close,
    show(number, label, focus, rewards = []) {
      if (dialog.open) return;
      bell = number; ending = false; returnLabel = label; returnFocus = focus;
      const stats = dialog.querySelector('#passage-rewards');
      stats.replaceChildren(); stats.hidden = !rewards.length;
      for (const [name, value] of rewards) {
        const row = document.createElement('div'), term = document.createElement('dt'), amount = document.createElement('dd');
        setText(term,name); amount.textContent=value; row.append(term,amount); stats.append(row);
      }
      dialog.showModal();
      paint();
      stopCue = ring(bell);
    }
  };
}
