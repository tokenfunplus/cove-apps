import { actText } from './playtext.js';
import { tr } from './language.js';
import { stopAngle } from './engine.js';

const $ = id => document.getElementById(id);
const radians = d => d * Math.PI / 180;
const rotate = (el, d) => { el.style.transform = 'rotate(' + d + 'deg)'; };
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const point = (el, x, y, w) => {
  el.style.left = x / 15.36 + '%';
  el.style.top = y / 10.24 + '%';
  el.style.width = w / 15.36 + '%';
};

function part(id, x, y, w) {
  point($(id), x, y, w);
}
function mount() {
  part('body',132,307,415);
  part('star',461,247,126);
  part('ear',267,367,140);
  part('bird',435,154,131);
  part('spin',719,210,500);
  part('pointer',937,149,92);
  part('hub',904,379,130);
  part('slip',188,810,410);
  part('plunger',679,812,218);
  part('key',1116,678,338);
  part('pin',1213,873,82);
  const gears = [[624,718,140],[712,684,145],[766,746,184],[1153,708,166],[1287,668,153]].map(([x,y,w]) => {
    const gear = new Image();
    gear.src = 'art/gear.png';
    gear.alt = '';
    point(gear, x-w/2, y-w/2, w);
    document.querySelector('.gears').append(gear);
    return gear;
  });
  for (const [x,y] of [[393,101],[524,33],[767,-4],[1014,34],[1147,100]]) {
    const bulb = document.createElement('span');
    point(bulb,x-65,y-65,130);
    document.querySelector('.lights').append(bulb);
  }
  return gears;
}

// A short mechanical click or spring impact, started only by a user gesture.
let sound;
function strike(pitch = 950, decay = .045) {
  if (!sound || $('audio').getAttribute('aria-pressed') !== 'true') return;
  const clock = sound.currentTime;
  const hammer = sound.createOscillator();
  const level = sound.createGain();
  hammer.type = 'triangle';
  hammer.frequency.setValueAtTime(pitch,clock);
  hammer.frequency.exponentialRampToValueAtTime(pitch * .42,clock + decay);
  level.gain.setValueAtTime(.10,clock);
  level.gain.exponentialRampToValueAtTime(.0001, clock + decay);
  hammer.connect(level).connect(sound.destination);
  hammer.start(clock);
  hammer.stop(clock + decay);
}

function animate(ms, frame) {
  if (motion.matches) { frame(1); return Promise.resolve(); }
  return new Promise(resolve => {
    const begin = performance.now();
    function tick(now) {
      const t = motion.matches || document.hidden ? 1 : Math.min(1, Math.max(0, (now-begin) / ms));
      frame(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
}

export function mechanism(wind) {
  const gears = mount();
  const key = $('key'), wheel = $('wheel');
  const speaker = $('audio');
  speaker.hidden = !window.AudioContext;
  speaker.onclick = () => {
    sound ??= new AudioContext();
    sound.resume().catch(() => {});
    const active = speaker.getAttribute('aria-pressed') !== 'true';
    speaker.setAttribute('aria-pressed', String(active));
    speaker.querySelector('use').setAttribute('href', active ? '#sound' : '#mute');
    strike(530, .16);
  };

  let angle = 0, keyTurn = 0, lastClick = 0, drag;
  function mechanics(deg, torque) {
    angle = deg;
    keyTurn = torque;
    rotate(key,torque);
    rotate(wheel,deg);
    gears.forEach((g,i) => rotate(g,(i%2 ? -1 : 1) * (deg + torque) + i*30));
    const cog = Math.floor((deg + 30) / 60);
    if (lastClick !== cog && $('stage').classList.contains('running')) strike(920 + (cog%3)*70);
    lastClick = cog;
  }
  function crank(degree) {
    keyTurn = degree;
    mechanics(angle,degree);
    rotate($('pointer'), -5 * Math.sin(radians(degree*4)));
  }
  key.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary || key.disabled || motion.matches) return;
    const r = $('pin').getBoundingClientRect();
    drag = { x: r.x+r.width/2, y: r.y+r.height/2, id: e.pointerId };
    drag.last = Math.atan2(e.clientY-drag.y, e.clientX-drag.x);
    key.setPointerCapture(e.pointerId);
  };
  key.onpointermove = e => {
    if (e.pointerId !== drag?.id) return;
    const a = Math.atan2(e.clientY-drag.y, e.clientX-drag.x);
    const delta = Math.atan2(Math.sin(a-drag.last),Math.cos(a-drag.last)) * 180 / Math.PI;
    drag.last = a;
    const next = Math.max(-260, Math.min(320,keyTurn + delta));
    if (Math.trunc(next/15) !== Math.trunc(keyTurn/15)) strike(610);
    crank(next);
  };
  key.onpointercancel = key.onlostpointercapture = () => {
    if (drag) { drag = null; crank(0); }
  };
  key.onpointerup = e => {
    if (e.pointerId !== drag?.id) return;
    drag = null;
    // Finish here because the key may have rotated out from under the pointer.
    wind();
  };
  key.onclick = e => { if (!e.detail || motion.matches) wind(); };
  $('spin').onclick = wind;

  function toy(t, amplitude) {
    const rise = Math.sin(t * Math.PI);
    rotate($('jumbo'),amplitude*rise*Math.cos(t*4*Math.PI));
    rotate($('ear'),amplitude*rise*4*Math.sin(t*6*Math.PI));
    rotate($('star'),amplitude*rise*3*Math.cos(t*5*Math.PI));
    $('bird').style.transform = 'translateY(' + (-28*rise*Math.abs(Math.sin(3*Math.PI*t))) + '%) rotate(' + amplitude*rise*6*Math.sin(t*4*Math.PI) + 'deg)';
  }

  function print(ticket) {
    ticket=actText(ticket);
    const glyphs = Intl.Segmenter
      ? Array.from(new Intl.Segmenter().segment(ticket.title), part => part.segment)
      : Array.from(ticket.title);
    const text = glyphs.length <= 26 ? ticket.title : glyphs.slice(0,24).join('') + '…';
    const title = $('paperTitle');
    title.textContent = text;
    title.style.fontSize = '3.38cqw';
    title.style.transform = '';
    title.classList.remove('rows');
    const scale = Math.min(1, $('slip').clientWidth * .72 / Math.max(1,title.scrollWidth));
    if (scale < .69) {
      title.style.fontSize = '2cqw';
      title.classList.add('rows');
      // Oversized custom titles are available in full on the expanded ticket.
      let limit = Math.min(glyphs.length,24);
      while (title.scrollHeight > title.clientHeight + 1 && limit > 1) {
        title.textContent = glyphs.slice(0,--limit).join('') + '…';
      }
    } else {
      title.style.transform = 'translateX(-50%) scaleX(' + scale + ')';
    }
    $('mark').src = 'art/stamp-' + ticket.theme + '.png';
    $('slip').setAttribute('aria-label', tr('Read ticket, ') + ticket.title);
    $('slip').title = ticket.title;
    $('cabinet').classList.toggle('finished', ticket.done);
    $('plunger').firstElementChild.textContent = ticket.skipped ? tr('End') : ticket.done ? tr('Next') : ticket.puzzle ? tr('Play') : tr('Done');
  }
  function reset(ticket) {
    drag = null;
    $('paper').style.transform = '';
    mechanics(stopAngle(ticket.theme),0);
    rotate($('pointer'),0);
    print(ticket);
  }
  async function spin(ticket) {
    const start = angle, keyStart = keyTurn;
    const end = 720 + (stopAngle(ticket.theme) - start + 360) % 360;
    let printed = false;
    $('stage').classList.add('running');
    strike(370, .22);
    await animate(2320,t => {
      const wind = Math.min(t / .34,1);
      const run = Math.max(0,Math.min(1,(t-.11)/.71));
      const degree = start + end * (1 - Math.pow(1-run,3)) + (t > .82 ? 2.8*Math.sin((t-.82)*34)*(1-t)/.18 : 0);
      mechanics(degree,keyStart + ((keyStart<0?-360:360)-keyStart) * (1-Math.pow(1-wind,2)));
      const click = ((degree+30)%60+60)%60;
      rotate($('pointer'), -Math.max(0,1-click/18) * 10 * (1-Math.pow(run,6)));
      toy(t,3);
      if (t >= .8 && !printed) { print(ticket); printed = true; strike(320,.24); }
      const paper = t < .8 ? Math.min(t/.13,1) : Math.pow((1-t)/.2,1.65);
      $('paper').style.transform = 'translateY(' + -103*paper + '%)';
    });
    $('stage').classList.remove('running');
    reset(ticket);
  }
  async function celebrate(ticket) {
    print(ticket);
    strike(488,.22);
    $('stage').classList.add('celebrate');
    await animate(900,t=>toy(t,4));
    $('stage').classList.remove('celebrate');
  }
  return { spin, celebrate, reset, print, get dragging() { return !!drag; } };
}
