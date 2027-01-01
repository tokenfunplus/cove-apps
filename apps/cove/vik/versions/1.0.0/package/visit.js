import { nearbyWindow, watchWindow } from './cabin-views.js';
import { stairs } from './cabin-stairs.js';
import { doorAt, stairHint } from './indoors.js';
import { houses, layout } from './cabin-layout.js';
import { portHints } from './island-words.js';
import { residentsAt, meals } from './homelife-state.js';
import { nextHour, clockText } from './climate.js';
import { t, language } from './locale.js';

const { hypot, abs, atan2 } = Math;
const svg = (content) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + content + '</svg>';
const symbols = {
  view: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/>'),
  back: svg('<path d="M5 10h11a5 5 0 0 1 0 10H9M10 4l-6 6 6 6"/>'),
  stairs: svg('<path d="M2 20h6v-6h6V8h7V3"/>'),
  enter: svg('<path d="M4 20V9l8-6 8 6v11H4Zm6 0v-7h4v7M2 10l10-8 10 8"/>'),
  leave: svg('<path d="M13 19v2H4V3h9v2m-3 7h12m-5-5 5 5-5 5"/>'),
  shop: svg('<path d="M3 10v10h18V10M2 9l3-6h14l3 6M2 9q2 5 5 0 3 5 5 0 3 5 5 0 3 5 5 0M9 20v-6h6v6"/>'),
  inn: svg('<path d="M2 5v15m20-1v-6q0-4-4-4h-7v6m-9 0h20"/><circle cx="6.7" cy="10.2" r="2"/>'),
  cook: svg(
    '<path d="M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Zm0 3H2m17 0h3M9 7c2-2-2-2 0-5m6 5c2-2-2-2 0-5"/>',
  ),
  talk: svg('<path d="M5 18a9 8 0 1 1 6 2l-7 2Z M8 12h.1m3.9 0h.1m3.9 0h.1"/>'),
  table: svg('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'),
  sleep: svg('<path d="M13 3a9 9 0 1 0 8 10A7 7 0 0 1 13 3Z"/>'),
};
const words = {
  dairy: 'The milk is still warm. I left a jug by the stove if you want porridge.',
  inn: 'Ring the bell at the desk, even if it’s late. Breakfast comes with the room.',
  trade: 'I keep rye and berries for the long walk home. You can bake them together at any stove.',
  weaving: 'Each stripe in that rug is a winter I spent here. The first one is barely straight.',
  bakery: 'You can smell the bread from halfway down the lane. I always bake an extra loaf for the post.',
  fishing: 'The best time to mend a net is when the lake is too rough to fish.',
  herbs: 'See the bunches hanging up there? Turn them each morning or they lose their scent.',
  carpenter: 'That table came from a single pine. Feel the rings along the edge.',
};
function speech(p, house, n) {
  if (n.activity === 'cook') return 'Give it one more stir. I’ll leave the stove free for you.';
  if (n.activity === 'eat') return 'Come in, there’s room at the table. The bread is best while it’s warm.';
  if (p.climate.rain > 0.12 && n.activity === 'work')
    return 'Stay a while. The rain sounds better from this side of the door.';
  return portHints[house.title] || words[house.theme];
}
export function nextMeal(c, house) {
  const choices = [];
  for (const [i, [prep, meal]] of meals.entries()) {
    if (house.kind === 'home' || house.people.length > 1)
      choices.push({ time: nextHour(c, prep + 0.25), label: 'Meal prep' });
    choices.push({ time: nextHour(c, meal + 0.15), label: ['Breakfast', 'Lunch', 'Supper'][i] });
  }
  return choices.sort((a, b) => a.time - b.time)[0];
}
function closeTo(r, o, d) {
  return hypot(Math.max(0, abs(r.x - o.x) - o.w / 2), Math.max(0, abs(r.z - o.z) - o.d / 2)) < d;
}
export function roomActions(p) {
  const r = p.room,
    h = houses[r.id],
    { counter, table, stove } = layout(h);
  if (r.lookout) return [{kind:'back', label:t('Step back')}];
  const glass = nearbyWindow(r);
  const view = glass && { kind:'view', label:t('Look outside'), glass };
  if (r.y > 0) return view ? [view] : [];
  const result = [];
  if (r.z > 2.54 && abs(r.x) < 1.38) result.push({ kind: 'leave', label: t('Leave house') });
  if (counter && closeTo(r, counter, 1.55)) {
    const asleep = p.climate.hour >= 21 || p.climate.hour < 6;
    result.push(
      h.kind === 'inn'
        ? { kind: 'inn', label: t(asleep ? 'Ring for service' : 'Food & lodging') }
        : { kind: 'shop', label: t(asleep ? 'Opens at 06:00' : 'Browse goods'), closed: asleep },
    );
  }
  if (closeTo(r, stove, 1.47)) result.push({ kind: 'cook', label: t('Use the stove') });
  let person,
    range = 1.84;
  for (const n of residentsAt(p, h)) {
    const distance = hypot(r.x - n.x, r.z - n.z);
    if (n.activity !== 'walk' && distance < range) {
      person = n;
      range = distance;
    }
  }
  if (person) {
    const sleep = person.activity === 'sleep';
    result.push({
      kind: sleep ? 'sleep' : 'talk',
      person,
      label: t(sleep ? '{name} is sleeping' : 'Talk to {name}', { name: t(person.name) }),
    });
  }
  if ((h.kind === 'home' || h.people.length > 1) && closeTo(r, table, 1.15)) {
    const { time, label } = nextMeal(p.climate, h);
    result.push({
      kind: 'table',
      time,
      label: t('Wait at the table'),
      detail: t(label) + ' · ' + clockText(time),
    });
  }
  if (view) result.splice(1, 0, view);
  return result.slice(0, 2);
}

export function visit(walker, goods, transition, unlock, say) {
  const p = walker.p,
    hud = document.getElementById('hud');
  const create = (id, tag = 'button', parent = hud) => {
    const node = document.createElement(tag);
    node.id = id;
    node.hidden = true;
    parent.append(node);
    return node;
  };
  const title = create('houseName', 'div');
  const hint = create('stairWay', 'div');
  const back = create('exitDoor', 'button', hud.querySelector('nav'));
  back.innerHTML = symbols.leave;
  const row = create('visitor', 'div'),
    primary = create('doorAction', 'button', row),
    other = create('alsoDo', 'button', row);
  const conversation = create('byTheFire');
  conversation.innerHTML = '<b></b><span></span><i>◆</i>';
  function stop() {
    if (p.room) {
      delete p.room.lookout;
      p.room.talking = undefined;
      p.room.talkLine = '';
    }
    conversation.hidden = true;
  }
  function cross(enter) {
    stop();
    if (!(enter ? walker.enterHouse() : walker.leaveHouse())) return;
    p.combat.events.push({ kind: 'door' });
    transition();
    update();
  }
  back.onclick = () => {
    unlock();
    cross(false);
  };
  function use(index = 0, explicit = false) {
    const r = p.room;
    if (!r) {
      if (!doorAt(p) || (!explicit && !index && p.neighbor)) return false;
      cross(true);
      return true;
    }
    if (r.talking !== undefined) {
      stop();
      return true;
    }
    const choices = roomActions(p),
      a = choices[index] || choices[0];
    if (!a) return true;
    if (a.kind === 'back') stop();
    else if (a.kind === 'view') {
      p.vx = p.vz = p.speed = 0;
      watchWindow(r, a.glass);
    }
    else if (a.kind === 'leave') cross(false);
    else if (a.kind === 'talk') {
      const n = a.person;
      r.talking = n.id;
      r.talkUntil = p.time + 6.5;
      r.yaw = atan2(n.x - r.x, r.z - n.z);
      conversation.children[0].textContent = t(n.name);
      conversation.children[1].textContent = t(speech(p, houses[r.id], n));
      r.talkLine = conversation.children[1].textContent;
      conversation.hidden = false;
    } else if (a.kind === 'sleep') say('Let them sleep.');
    else if (a.kind === 'table') {
      if (walker.waitUntil(a.time)) transition();
    } else if (a.closed) say('Opens at 06:00');
    else goods.open(houses[r.id], a.kind);
    update();
    return true;
  }
  primary.onclick = () => {
    unlock();
    use(0, true);
  };
  other.onclick = () => {
    unlock();
    use(1, true);
  };
  conversation.onclick = stop;
  function button(node, action, key) {
    node.hidden = !action;
    if (!action) return;
    const { kind, label, detail } = action;
    const stamp = kind + label + detail + key;
    if (node.dataset.copy === stamp) return;
    node.dataset.copy = stamp;
    node.dataset.action = kind;
    node.innerHTML =
      symbols[kind] +
      '<span>' +
      label +
      (detail ? '<small>' + detail + '</small>' : '') +
      '</span><kbd>' +
      key +
      '</kbd>';
  }
  let last = '';
  function update() {
    const r = p.room,
      h = r ? houses[r.id] : doorAt(p);
    const upper = r?.y === stairs.height;
    const direction = stairHint(r);
    const hintText = !r || r.lookout || r.talking !== undefined || !direction ? '' :
      t(direction === 'up' ? 'Stairs up' : 'Stairs down');
    if (hint.dataset.label !== hintText) {
      hint.hidden = !hintText;
      hint.dataset.label = hintText;
      hint.innerHTML = symbols.stairs + hintText;
    }
    const key = (r ? r.id : 'out') + language() + upper;
    if (key !== last) {
      document.body.classList.toggle('inHouse', !!r);
      title.hidden = back.hidden = !r;
      if (r) {
        back.title = t('Leave house');
        back.setAttribute('aria-label', back.title);
        title.innerHTML =
          (upper ? symbols.stairs : symbols[h.kind] || symbols.enter) +
          '<span><small>' +
          t(upper ? 'Upstairs' : h.kind === 'inn' ? 'Inn' : h.kind === 'shop' ? 'Village shop' : 'At home') +
          '</small>' +
          t(h.title) +
          '</span>';
      }
      last = key;
    }
    if (!conversation.hidden && (!r || r.talking === undefined || p.time > r.talkUntil)) stop();
    if (!h || !conversation.hidden) {
      row.hidden = true;
      return;
    }
    const list = r ? roomActions(p) : [{ kind: 'enter', label: t('Enter {place}', { place: t(h.title) }) }];
    row.hidden = !list.length;
    button(primary, list[0], r ? 'F' : 'E');
    button(other, list[1], 'E');
  }
  return { update, use, stop };
}
